import io
from datetime import datetime
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER


def generate_certificate_pdf_bytes(
    volunteer_name: str,
    event_name: str,
    certificate_number: str,
    issue_date: str = None,
    hours_volunteered: float = 0.0
) -> bytes:
    """
    Generates a beautifully styled Rotaract PDF Certificate as a byte stream using ReportLab.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(letter),
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40,
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CertTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=30,
        leading=36,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#D90429')  # Rotaract Red
    )

    subtitle_style = ParagraphStyle(
        'CertSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#2B2D42')
    )

    cert_to_style = ParagraphStyle(
        'CertTo',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=13,
        leading=16,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#555555')
    )

    name_style = ParagraphStyle(
        'CertName',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#D90429')
    )

    body_style = ParagraphStyle(
        'CertBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=18,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#333333')
    )

    meta_style = ParagraphStyle(
        'CertMeta',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        alignment=TA_CENTER,
        textColor=colors.HexColor('#666666')
    )

    date_str = issue_date or datetime.now().strftime("%B %d, %Y")
    hours_str = f" for completing {hours_volunteered:g} volunteering hours" if hours_volunteered > 0 else ""

    elements = []

    # Title & Subtitle
    elements.append(Paragraph("ROTARACT CLUB OF PONDICHERRY", subtitle_style))
    elements.append(Spacer(1, 10))
    elements.append(Paragraph("CERTIFICATE OF APPRECIATION", title_style))
    elements.append(Spacer(1, 15))

    # Recipient
    elements.append(Paragraph("This certificate is proudly presented to", cert_to_style))
    elements.append(Spacer(1, 15))
    elements.append(Paragraph(volunteer_name, name_style))
    elements.append(Spacer(1, 15))

    # Body
    body_text = (
        f"In sincere recognition and appreciation for active participation and dedication to "
        f"<b>{event_name}</b>{hours_str}. Your exemplary contribution has made a lasting impact "
        f"on our community service initiative."
    )
    elements.append(Paragraph(body_text, body_style))
    elements.append(Spacer(1, 30))

    # Signatures & Meta Block
    sig_data = [
        [
            Paragraph("________________________<br/><b>President</b><br/>Rotaract Pondicherry", meta_style),
            Paragraph(f"<b>Certificate No:</b> {certificate_number}<br/><b>Issue Date:</b> {date_str}", meta_style),
            Paragraph("________________________<br/><b>Club Secretary</b><br/>Rotaract Pondicherry", meta_style)
        ]
    ]
    sig_table = Table(sig_data, colWidths=[230, 230, 230])
    sig_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    elements.append(sig_table)

    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
