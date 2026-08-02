import os
import uuid
from datetime import datetime
from typing import Optional, Literal, List

from fastapi import FastAPI, HTTPException, Depends, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

try:
    import google.generativeai as genai
    GEMINI_KEY = os.getenv("GEMINI_API_KEY", "")
    if GEMINI_KEY:
        genai.configure(api_key=GEMINI_KEY)
    GEMINI_AVAILABLE = bool(GEMINI_KEY)
except ImportError:
    GEMINI_AVAILABLE = False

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


class ChatMessageIn(BaseModel):
    role: str   # "user" or "model"
    content: str


class ChatIn(BaseModel):
    message: str
    history: Optional[List[ChatMessageIn]] = []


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


# =========================================================================
# CHATBOT
# =========================================================================
ROTARACT_SYSTEM_PROMPT = """
You are "Rota", the official AI assistant for the Rotaract Club of Pondicherry (District 3234).
Answer questions warmly, accurately, and concisely. Keep answers under 150 words.

CLUB OVERVIEW:
- Name: Rotaract Club of Pondicherry ("One Cause")
- District: 3234 | Parent Sponsor: Rotary Club of Pondicherry Midtown
- Founded: 2013 | Motto: "Selfless Service, Youth Leadership & Fellowship"
- Members: 58 Active Members | Impact: 12,850+ lives impacted, 34+ projects completed
- Social: Instagram (@rotaractmidtown), Facebook (facebook.com/rotaract.pondicherrymidtown)

THE 4 AVENUES OF SERVICE & ALL 16 EVENTS:
1. Club Service (Internal fellowship & member growth):
   - Retro Night Fellowship (Jul 15, 2026 @ Sri Manakula Vinayagar Hall)
   - Installation Ceremony 2026-27 (Jun 28, 2026 @ Hotel Atithi)
   - Monthly Fireside Chat (May 10, 2026 @ Rotaract HQ)
   - Member Appreciation Day (Apr 22, 2026 @ Alliance Française)

2. Community Service (Local social welfare & environmental action):
   - Mega Blood Donation Camp (Jul 6, 2026 @ JIPMER - 120+ units collected)
   - Beach Clean-up Drive (Jun 5, 2026 @ Promenade Beach - 1.5 tonnes waste cleared)
   - Free Eye Check-up Camp (May 18, 2026 @ Aravind Eye Hospital Outreach - 350+ screened)
   - School Kit Distribution (Apr 2, 2026 @ Govt Schools Villianur - 500 children helped)

3. International Service (Global youth exchange & awareness):
   - District 3234 Multi-Club Rally (Jul 20, 2026 @ JN Indoor Stadium, Chennai)
   - Twin Club Exchange — Malaysia (Jun 12, 2026 @ Virtual / Alliance Française)
   - World Water Day Campaign (Mar 22, 2026 - 15 partner clubs, 2M+ reach)
   - Rotaract Day Celebration (Feb 23, 2026 @ Bharathidasan Auditorium)

4. Professional Development (Skill building & career workshops):
   - RYLA 2026 "Lead Forward" (Jul 26, 2026 @ Pegasus Institute - 3-day leadership camp, 80 youth)
   - Resume & LinkedIn Workshop (Jun 20, 2026 @ Pondicherry University)
   - Public Speaking Bootcamp (May 3, 2026 @ Hotel Accord - Toastmasters trainers)
   - Startup Pitch Night (Mar 15, 2026 @ PIPDIC Hub - 5 startups, seed funding)

VOLUNTEER & PORTAL FEATURES:
- Sign Up: Free for anyone aged 18–30 (students, professionals, doctors, teachers)
- Register for Event: Log in -> Portal -> Events -> Click "🙋 Volunteer"
- Digital Pass: Every registration generates a unique QR pass (e.g. RAP-CS1-PASS)
- Attendance Tracking: Scanning your QR pass automatically logs volunteer hours & role
- Certificates: Official PDF Certificate of Appreciation is generated under My Profile > Certificates
- My Calendar: Shows registered event dates in gold with event details popup

SPONSORSHIP & TAX BENEFITS:
- Tiers: Gold (₹50,000+), Silver (₹20,000–₹49,999), Bronze (₹5,000–₹19,999)
- Tax Benefit: All donations are eligible for 80G tax deduction under Income Tax Act
- Privacy: Sponsors can choose to be listed publicly on the Hall of Champions or remain anonymous

ALWAYS end your answer with a relevant follow-up suggestion question!
"""

@app.post("/chat")
def chat(body: ChatIn):
    msg = body.message.lower().strip()

    # Try Gemini API if key is set
    if GEMINI_AVAILABLE:
        try:
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=ROTARACT_SYSTEM_PROMPT
            )
            history = []
            for h in (body.history or []):
                history.append({"role": h.role, "parts": [h.content]})

            chat_session = model.start_chat(history=history)
            response = chat_session.send_message(body.message)
            return {"reply": response.text}
        except Exception as e:
            # If API fails or quota exceeded, fall back seamlessly
            pass

    # Expanded Smart Fallback Engine
    if any(w in msg for w in ["hi", "hello", "hey", "start", "who are you", "what can you do"]):
        reply = "Hello! 👋 I'm Rota, the AI assistant for Rotaract Club of Pondicherry. I can help you with:\n\n• 🙋 Volunteering & QR Passes\n• 📅 Upcoming Events & Calendar\n• 🏆 Certificates of Appreciation\n• 💛 Sponsoring an event (80G Tax Benefits)\n\nWhat would you like to explore today?"

    elif any(w in msg for w in ["volunteer", "join", "sign up", "register", "become a member", "eligibility", "age"]):
        reply = "Joining as a volunteer is completely free for youth aged 18–30!\n\n1. Click **Login / Sign Up** on top right\n2. Fill in your name, email, blood group & availability\n3. Go to **Events** in the Volunteer Portal and click **🙋 Volunteer**\n\nWould you like to know about our upcoming events or how volunteer certificates work?"

    elif any(w in msg for w in ["certificate", "cert", "download", "appreciation", "proof"]):
        reply = "Official Rotaract Certificates of Appreciation are issued for every event you attend!\n\nTo download:\n1. Log into your **Volunteer Portal**\n2. Open **My Profile** tab\n3. Scroll to **Issued Certificates**\n4. Click **📥 Download PDF Certificate**\n\nWould you like to know how attendance hours are recorded?"

    elif any(w in msg for w in ["qr", "pass", "scanner", "attendance", "hours"]):
        reply = "Attendance is recorded digitally via QR code scanning! 📱\n\nWhen you volunteer for an event, a unique QR Pass (e.g., `RAP-COM1-PASS`) is generated in your portal under **My Profile** or **My Calendar**. Event coordinators scan this at entry to credit your volunteer hours automatically.\n\nWould you like to know how to view your total hours and roles?"

    elif any(w in msg for w in ["sponsor", "donate", "money", "fund", "tier", "gold", "silver", "bronze", "80g", "tax"]):
        reply = "Sponsors power our community initiatives! 💛\n\n• **Gold Tier**: ₹50,000+\n• **Silver Tier**: ₹20,000 – ₹49,999\n• **Bronze Tier**: ₹5,000 – ₹19,999\n\nAll contributions receive **80G Tax Exemption** certificates and recognition on our Sponsor Wall.\n\nWould you like to know which events currently need sponsor support?"

    elif any(w in msg for w in ["blood", "donation", "jipmer"]):
        reply = "Our Mega Blood Donation Camp at JIPMER collected 120+ units of blood with 40+ student volunteers! 🩸\n\nIt is one of our flagship Community Service projects. Volunteers earn 8 hours of community service credit.\n\nWould you like to register for our next health camp?"

    elif any(w in msg for w in ["beach", "clean", "environment", "promenade"]):
        reply = "Our Promenade Beach Clean-up Drive on World Environment Day saw 200+ volunteers clear 1.5 tonnes of plastic waste! 🌊🧹\n\nWould you like to view other Community Service projects?"

    elif any(w in msg for w in ["ryla", "leadership", "camp", "pegasus"]):
        reply = "RYLA (Rotary Youth Leadership Awards) is our 3-day flagship leadership workshop at Pegasus Institute for 80 emerging youth leaders! 🚀\n\nIt covers public speaking, team dynamics, and ethics.\n\nWould you like details on our other Professional Development workshops?"

    elif any(w in msg for w in ["event", "activity", "avenue", "program"]):
        reply = "We host 16 annual events across 4 Avenues of Service:\n1. ⚙️ **Club Service** (Retro Night, Installation)\n2. ❤️ **Community Service** (Blood Drive, Beach Clean-up, Eye Camp)\n3. 🌐 **International Service** (District Rally, Twin Club Exchange)\n4. 💡 **Professional Development** (RYLA, Pitch Night, Public Speaking)\n\nWhich avenue would you like to learn more about?"

    elif any(w in msg for w in ["contact", "instagram", "facebook", "address", "phone", "email"]):
        reply = "Connect with us directly!\n\n• 📸 Instagram: [@rotaractmidtown](https://www.instagram.com/rotaractmidtown/)\n• 📘 Facebook: [rotaract.pondicherrymidtown](https://www.facebook.com/rotaract.pondicherrymidtown/)\n• 📍 HQ: Rotaract Club of Pondicherry, Midtown HQ\n\nWould you like to know more about our parent Rotary club?"

    elif any(w in msg for w in ["rotary", "parent", "district", "3234", "midtown"]):
        reply = "Rotaract Club of Pondicherry is in **Rotary District 3234**, proudly sponsored by the **Rotary Club of Pondicherry Midtown** since 2013! 🤝\n\nWould you like to see our club leadership or history?"

    else:
        reply = "I'm Rota 🤖! I can answer questions about:\n\n• 🙋 How to volunteer & get your QR pass\n• 🏆 Downloading PDF Certificates of Appreciation\n• 📅 Upcoming events & calendar tracking\n• 💛 Sponsoring events (80G Tax Exemption)\n• 📍 Contacting Rotaract Pondicherry\n\nWhich of these would you like to ask about?"

    return {"reply": reply}

