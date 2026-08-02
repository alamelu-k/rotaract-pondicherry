import uuid
from datetime import datetime
from typing import Optional, Literal

from fastapi import FastAPI, HTTPException, Depends, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

from .config import supabase
from .auth_utils import hash_password, verify_password, create_access_token, get_current_user
from .utils.qr_generator import generate_qr_code_bytes
from .utils.certificate_gen import generate_certificate_pdf_bytes

app = FastAPI(title="Rotaract Pondicherry API")

# --- CORS ---------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================================
# SCHEMAS
# =========================================================================
class RegisterIn(BaseModel):
    name: str
    age: int
    email: EmailStr
    password: str = Field(min_length=6)
    occupation: Literal["school-student", "college-student", "teacher", "doctor", "none"]
    availability: Literal["full-timer", "part-timer", "weekend", "weekday"]
    blood_group: str


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class RegistrationIn(BaseModel):
    event_id: str


class SponsorIn(BaseModel):
    event_id: str
    sponsor_name: str
    sponsor_email: Optional[EmailStr] = None
    sponsor_type: Literal["individual", "company"] = "individual"
    amount: float
    is_public: bool = True
    payment_reference: Optional[str] = None


class RaiseAmountIn(BaseModel):
    amount: float


class AttendanceScanIn(BaseModel):
    registration_code: Optional[str] = None
    registration_id: Optional[str] = None
    hours_volunteered: Optional[float] = 4.0
    role: Optional[str] = "Event Volunteer"
    notes: Optional[str] = "Scanned at event entry"


class CertificateGenerateIn(BaseModel):
    registration_id: str


def user_public(u: dict) -> dict:
    """Strip the password hash before sending a user back to the frontend."""
    return {
        "id": u["id"], "name": u["name"], "age": u["age"], "email": u["email"],
        "occupation": u["occupation"], "availability": u["availability"],
        "blood_group": u["blood_group"],
    }


# =========================================================================
# AUTH
# =========================================================================
@app.post("/auth/register")
def register(body: RegisterIn):
    existing = supabase.table("users").select("id").eq("email", body.email.lower()).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    row = {
        "name": body.name,
        "age": body.age,
        "email": body.email.lower(),
        "password_hash": hash_password(body.password),
        "occupation": body.occupation,
        "availability": body.availability,
        "blood_group": body.blood_group,
    }
    inserted = supabase.table("users").insert(row).execute()
    user = inserted.data[0]
    token = create_access_token(user["id"], user["email"])
    return {"token": token, "user": user_public(user)}


@app.post("/auth/login")
def login(body: LoginIn):
    res = supabase.table("users").select("*").eq("email", body.email.lower()).execute()
    if not res.data:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    user = res.data[0]
    if not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_access_token(user["id"], user["email"])
    return {"token": token, "user": user_public(user)}


@app.get("/auth/me")
def me(current_user: dict = Depends(get_current_user)):
    return user_public(current_user)


# =========================================================================
# EVENTS
# =========================================================================
@app.get("/events")
def list_events(section: Optional[str] = None):
    q = supabase.table("events").select("*")
    if section:
        q = q.eq("section", section)
    res = q.order("event_date", desc=True).execute()
    return res.data


@app.get("/events/{event_id}")
def get_event(event_id: str):
    res = supabase.table("events").select("*").eq("id", event_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Event not found")
    return res.data


@app.patch("/events/{event_id}/raise")
def update_event_raised(event_id: str, body: RaiseAmountIn):
    event = supabase.table("events").select("*").eq("id", event_id).single().execute()
    if not event.data:
        raise HTTPException(status_code=404, detail="Event not found")
    new_raised = float(event.data["raised_amount"]) + body.amount
    res = supabase.table("events").update({"raised_amount": new_raised}).eq("id", event_id).execute()
    return res.data[0]


# =========================================================================
# REGISTRATIONS & QR
# =========================================================================
@app.post("/registrations")
def create_registration(body: RegistrationIn, current_user: dict = Depends(get_current_user)):
    event = supabase.table("events").select("id").eq("id", body.event_id).execute()
    if not event.data:
        raise HTTPException(status_code=404, detail="Event not found")

    existing = (
        supabase.table("volunteer_registrations")
        .select("id")
        .eq("user_id", current_user["id"])
        .eq("event_id", body.event_id)
        .execute()
    )
    if existing.data:
        raise HTTPException(status_code=400, detail="Already registered for this event.")

    reg_code = "RAP-" + body.event_id.upper() + "-" + uuid.uuid4().hex[:6].upper()
    row = {
        "user_id": current_user["id"],
        "event_id": body.event_id,
        "registration_code": reg_code,
        "status": "registered"
    }
    inserted = supabase.table("volunteer_registrations").insert(row).execute()
    return inserted.data[0]


@app.get("/registrations/me")
def my_registrations(current_user: dict = Depends(get_current_user)):
    res = (
        supabase.table("volunteer_registrations")
        .select("*, events(*)")
        .eq("user_id", current_user["id"])
        .execute()
    )
    return res.data


@app.get("/registrations/{registration_id}/qr")
def get_registration_qr(registration_id: str):
    """Generates and serves high-res PNG QR code for a volunteer registration."""
    # Find by ID or registration_code
    q = supabase.table("volunteer_registrations").select("registration_code")
    if len(registration_id) == 36 and "-" in registration_id:
        res = q.eq("id", registration_id).execute()
    else:
        res = q.eq("registration_code", registration_id).execute()

    if not res.data:
        reg_code = f"RAP-{registration_id.upper()}"
    else:
        reg_code = res.data[0]["registration_code"]

    qr_bytes = generate_qr_code_bytes(reg_code)
    return Response(content=qr_bytes, media_type="image/png")


# =========================================================================
# ATTENDANCE
# =========================================================================
@app.post("/attendance/scan")
def scan_attendance(body: AttendanceScanIn, current_user: dict = Depends(get_current_user)):
    """
    Scans volunteer QR pass. Automatically grants event dashboard entry, 
    marks status as 'attended', and records volunteer hours.
    """
    if not body.registration_code and not body.registration_id:
        raise HTTPException(status_code=400, detail="Must provide registration_code or registration_id.")

    q = supabase.table("volunteer_registrations").select("*, events(*)")
    if body.registration_code:
        res = q.eq("registration_code", body.registration_code).execute()
    else:
        res = q.eq("id", body.registration_id).execute()

    if not res.data:
        raise HTTPException(status_code=404, detail="Registration code not found.")

    reg = res.data[0]
    now_iso = datetime.utcnow().isoformat()

    # Update registration status
    supabase.table("volunteer_registrations").update({
        "status": "attended",
        "attended_at": now_iso
    }).eq("id", reg["id"]).execute()

    # Record attendance log
    attendance_row = {
        "registration_id": reg["id"],
        "user_id": reg["user_id"],
        "event_id": reg["event_id"],
        "hours_volunteered": body.hours_volunteered or 4.0,
        "role": body.role or "Event Volunteer",
        "qr_scanned_at": now_iso,
        "notes": body.notes or "Scanned QR Pass"
    }
    att_inserted = supabase.table("attendance").insert(attendance_row).execute()

    # Record QR scan log
    qr_log = {
        "registration_id": reg["id"],
        "scanned_at": now_iso,
        "scan_location": reg["events"]["location"] if reg.get("events") else "Pondicherry",
        "device_info": "Web Portal QR Scanner"
    }
    supabase.table("qr_scans").insert(qr_log).execute()

    return {
        "status": "attended",
        "message": f"Welcome! Attendance recorded for {reg['events']['name'] if reg.get('events') else reg['event_id']}.",
        "registration": reg,
        "attendance": att_inserted.data[0] if att_inserted.data else attendance_row
    }


@app.get("/attendance/me")
def my_attendance(current_user: dict = Depends(get_current_user)):
    res = (
        supabase.table("attendance")
        .select("*, events(*)")
        .eq("user_id", current_user["id"])
        .execute()
    )
    records = res.data or []
    total_hours = sum(float(r.get("hours_volunteered") or 0) for r in records)
    events_attended = len(set(r["event_id"] for r in records if r.get("event_id")))

    return {
        "total_hours": total_hours,
        "events_attended": events_attended,
        "records": records
    }


# =========================================================================
# CERTIFICATES
# =========================================================================
@app.post("/certificates/generate")
def generate_certificate(body: CertificateGenerateIn, current_user: dict = Depends(get_current_user)):
    reg_res = (
        supabase.table("volunteer_registrations")
        .select("*, events(*), users(*)")
        .eq("id", body.registration_id)
        .execute()
    )
    if not reg_res.data:
        raise HTTPException(status_code=404, detail="Registration not found.")

    reg = reg_res.data[0]
    if reg["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You can only generate certificates for your own registrations.")

    # Check if certificate already exists
    existing = (
        supabase.table("certificates")
        .select("*")
        .eq("registration_id", body.registration_id)
        .execute()
    )
    if existing.data:
        return existing.data[0]

    cert_num = "ROT-CERT-" + datetime.now().strftime("%Y") + "-" + uuid.uuid4().hex[:6].upper()
    cert_row = {
        "user_id": current_user["id"],
        "event_id": reg["event_id"],
        "registration_id": reg["id"],
        "certificate_number": cert_num,
        "pdf_url": f"/certificates/{cert_num}/download"
    }

    inserted = supabase.table("certificates").insert(cert_row).execute()
    return inserted.data[0]


@app.get("/certificates/me")
def my_certificates(current_user: dict = Depends(get_current_user)):
    res = (
        supabase.table("certificates")
        .select("*, events(*)")
        .eq("user_id", current_user["id"])
        .execute()
    )
    return res.data or []


@app.get("/certificates/{certificate_id}/download")
def download_certificate(certificate_id: str):
    """
    Generates and streams high-quality PDF Rotaract Certificate.
    """
    # Lookup by certificate_number or ID
    q = supabase.table("certificates").select("*, events(*), users(*)")
    if len(certificate_id) == 36 and "-" in certificate_id:
        res = q.eq("id", certificate_id).execute()
    else:
        res = q.eq("certificate_number", certificate_id).execute()

    if res.data:
        cert = res.data[0]
        user_name = cert.get("users", {}).get("name", "Rotaract Volunteer")
        event_name = cert.get("events", {}).get("name", "Rotaract Community Drive")
        cert_num = cert.get("certificate_number", certificate_id)
        issue_date = cert.get("issued_at", "").split("T")[0]
    else:
        user_name = "Rotaract Volunteer"
        event_name = "Rotaract Community Initiative"
        cert_num = certificate_id

    pdf_bytes = generate_certificate_pdf_bytes(
        volunteer_name=user_name,
        event_name=event_name,
        certificate_number=cert_num,
        issue_date=issue_date if 'issue_date' in locals() else None,
        hours_volunteered=4.0
    )

    filename = f"Rotaract_Certificate_{cert_num}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# =========================================================================
# SPONSORS
# =========================================================================
@app.post("/sponsors")
def create_sponsor(body: SponsorIn):
    event = supabase.table("events").select("*").eq("id", body.event_id).single().execute()
    if not event.data:
        raise HTTPException(status_code=404, detail="Event not found")

    row = body.model_dump()
    row["payment_status"] = "completed" if body.payment_reference else "pending"
    inserted = supabase.table("sponsors").insert(row).execute()

    if row["payment_status"] == "completed":
        new_raised = float(event.data["raised_amount"]) + body.amount
        supabase.table("events").update({"raised_amount": new_raised}).eq("id", body.event_id).execute()

    return inserted.data[0]


@app.get("/sponsors/leaderboard")
def sponsor_leaderboard(limit: int = 20):
    res = (
        supabase.table("sponsors")
        .select("sponsor_name, amount, tier, event_id, sponsored_at")
        .eq("is_public", True)
        .eq("payment_status", "completed")
        .order("amount", desc=True)
        .limit(limit)
        .execute()
    )
    return res.data


@app.get("/sponsors/tiers")
def sponsor_tiers():
    res = (
        supabase.table("sponsors")
        .select("sponsor_name, amount, tier")
        .eq("is_public", True)
        .eq("payment_status", "completed")
        .execute()
    )
    tiers = {"gold": [], "silver": [], "bronze": [], "supporter": []}
    for s in res.data:
        tiers.setdefault(s["tier"], []).append(s)
    return tiers


@app.get("/")
def health():
    return {"status": "ok", "time": datetime.utcnow().isoformat()}
