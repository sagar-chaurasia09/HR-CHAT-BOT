"""PDF report generator using ReportLab."""
import io
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle


def build_report(analysis: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm,
                            topMargin=2 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("H1", parent=styles["Heading1"], textColor=colors.HexColor("#1e3a8a"))
    h2 = ParagraphStyle("H2", parent=styles["Heading2"], textColor=colors.HexColor("#1e40af"))

    story = []
    cand = analysis.get("candidate", {})
    story.append(Paragraph("ATS Candidate Analysis Report", h1))
    story.append(Paragraph(f"Candidate: {cand.get('name','-')}", styles["Normal"]))
    story.append(Paragraph(f"Email: {cand.get('email','-')}", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(f"Recommendation: <b>{analysis.get('recommendation','-')}</b>", h2))
    story.append(Paragraph(f"Final ATS Score: <b>{analysis.get('final_score',0)}</b> / 100", styles["Normal"]))
    story.append(Paragraph(f"Confidence: {analysis.get('confidence_level','-')}", styles["Normal"]))
    story.append(Spacer(1, 12))

    breakdown = analysis.get("breakdown", {})
    rows = [["Metric", "Score"]] + [[k.replace("_", " ").title(), f"{v}"] for k, v in breakdown.items()]
    t = Table(rows, hAlign="LEFT", colWidths=[8 * cm, 4 * cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e3a8a")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ]))
    story.append(t)
    story.append(Spacer(1, 16))

    xai = analysis.get("explainable_ai", {})
    story.append(Paragraph("Explainable AI", h2))
    story.append(Paragraph(xai.get("reason", ""), styles["Normal"]))
    story.append(Spacer(1, 8))
    story.append(Paragraph(f"<b>Matched skills:</b> {', '.join(xai.get('matched_skills', [])) or '-'}", styles["Normal"]))
    story.append(Paragraph(f"<b>Missing skills:</b> {', '.join(xai.get('missing_skills', [])) or '-'}", styles["Normal"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph("Strengths", h2))
    for s in analysis.get("strengths", []):
        story.append(Paragraph(f"• {s}", styles["Normal"]))
    story.append(Spacer(1, 8))
    story.append(Paragraph("Weaknesses", h2))
    for s in analysis.get("weaknesses", []):
        story.append(Paragraph(f"• {s}", styles["Normal"]))
    story.append(Spacer(1, 12))

    iq = analysis.get("interview_questions", {})
    story.append(Paragraph("Interview Questions", h2))
    for section, qs in iq.items():
        story.append(Paragraph(f"<b>{section.replace('_',' ').title()}</b>", styles["Normal"]))
        for q in qs:
            story.append(Paragraph(f"• {q}", styles["Normal"]))
        story.append(Spacer(1, 6))

    doc.build(story)
    return buf.getvalue()
