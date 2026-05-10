from __future__ import annotations
import uuid
from datetime import datetime
from typing import Optional

from bson import ObjectId
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import io

from services import resume_parser, scoring, ai_analyzer
from services.report import build_report
from utils.db import get_db

router = APIRouter()


def _serialize(doc: dict) -> dict:
    if not doc:
        return doc
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])
    return doc


@router.post("/analyze")
async def analyze(
    job_description: str = Form(...),
    job_title: str = Form("Untitled Role"),
    file: UploadFile = File(...),
):
    data = await file.read()
    if not data:
        raise HTTPException(400, "Empty file")
    try:
        resume_text = resume_parser.parse_resume(file.filename or "", data)
    except ValueError as e:
        raise HTTPException(400, str(e))
    if not resume_text.strip():
        raise HTTPException(400, "Resume appears empty after parsing — try a different file.")

    contact = resume_parser.extract_contact(resume_text)

    # Extract features
    jd_required_skills = scoring.jd_skills(job_description)
    resume_skills = scoring.extract_skills(resume_text, job_description)
    skills_pct, matched, missing = scoring.skills_score(resume_skills, jd_required_skills)

    years = scoring.extract_experience_years(resume_text)
    required_years = scoring.required_years_from_jd(job_description)
    exp_pct = scoring.experience_score(years, required_years)

    edu_level = scoring.extract_education_level(resume_text)
    edu_pct = scoring.education_score(edu_level)

    certs = scoring.extract_certifications(resume_text)
    cert_pct = scoring.cert_score(certs)

    projects = scoring.extract_projects(resume_text)
    proj_pct = scoring.project_score(projects)

    sem_sim = scoring.semantic_similarity(resume_text, job_description)
    sem_pct = round(sem_sim * 100, 2)

    # JD match score = weighted skill + semantic
    jd_match = round(0.55 * skills_pct + 0.45 * sem_pct, 2)

    # Final ATS score (weighted)
    final = round(
        0.30 * skills_pct
        + 0.20 * exp_pct
        + 0.10 * edu_pct
        + 0.08 * cert_pct
        + 0.07 * proj_pct
        + 0.25 * sem_pct,
        2,
    )

    breakdown = {
        "skills_score": skills_pct,
        "experience_score": exp_pct,
        "education_score": edu_pct,
        "certification_score": cert_pct,
        "project_score": proj_pct,
        "semantic_similarity_score": sem_pct,
        "jd_match_score": jd_match,
        "final_ats_score": final,
    }

    rec = scoring.recommendation(final)
    conf = scoring.confidence_level({k: v for k, v in breakdown.items() if k != "final_ats_score"})

    insights = ai_analyzer.candidate_insights(resume_text, job_description, matched, missing)
    questions = ai_analyzer.interview_questions(resume_text, job_description)
    xai = ai_analyzer.explainable_ai(rec, matched, missing, breakdown, conf)

    analysis_id = str(uuid.uuid4())
    record = {
        "analysis_id": analysis_id,
        "created_at": datetime.utcnow(),
        "job_title": job_title,
        "job_description": job_description,
        "candidate": {
            **contact,
            "filename": file.filename,
            "experience_years": years,
            "education_level": edu_level,
        },
        "resume_text": resume_text,
        "jd_required_skills": jd_required_skills,
        "resume_skills": resume_skills,
        "matched_skills": matched,
        "missing_skills": missing,
        "certifications": certs,
        "projects": projects,
        "breakdown": breakdown,
        "jd_match_score": jd_match,
        "final_score": final,
        "recommendation": rec,
        "confidence_level": conf,
        "strengths": insights["strengths"],
        "weaknesses": insights["weaknesses"],
        "career_insights": insights["career_insights"],
        "interview_questions": questions,
        "explainable_ai": xai,
        "hr_override": None,
    }

    try:
        db = get_db()
        await db.analyses.insert_one(dict(record))
    except Exception:
        # DB may be unavailable in dev — return analysis anyway
        pass

    record.pop("_id", None)
    record["created_at"] = record["created_at"].isoformat()
    return record


class OverridePayload(BaseModel):
    analysis_id: str
    new_score: float
    new_recommendation: Optional[str] = None
    reason: str


@router.post("/override")
async def override(payload: OverridePayload):
    db = get_db()
    rec = payload.new_recommendation or scoring.recommendation(payload.new_score)
    update = {
        "hr_override": {
            "score": payload.new_score,
            "recommendation": rec,
            "reason": payload.reason,
            "at": datetime.utcnow().isoformat(),
        },
        "final_score": payload.new_score,
        "recommendation": rec,
    }
    try:
        result = await db.analyses.update_one(
            {"analysis_id": payload.analysis_id}, {"$set": update}
        )
        if result.matched_count == 0:
            raise HTTPException(404, "Analysis not found")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(503, f"DB unavailable: {e}")
    return {"ok": True, **update}


@router.get("/analyses")
async def list_analyses(limit: int = 50):
    try:
        db = get_db()
        cursor = db.analyses.find({}, {"resume_text": 0}).sort("created_at", -1).limit(limit)
        items = []
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            if isinstance(doc.get("created_at"), datetime):
                doc["created_at"] = doc["created_at"].isoformat()
            items.append(doc)
        return {"items": items}
    except Exception:
        return {"items": []}


@router.get("/analyses/{analysis_id}")
async def get_analysis(analysis_id: str):
    db = get_db()
    doc = await db.analyses.find_one({"analysis_id": analysis_id})
    if not doc:
        raise HTTPException(404, "Not found")
    doc["_id"] = str(doc["_id"])
    if isinstance(doc.get("created_at"), datetime):
        doc["created_at"] = doc["created_at"].isoformat()
    return doc


@router.get("/analyses/{analysis_id}/report")
async def download_report(analysis_id: str):
    db = get_db()
    doc = await db.analyses.find_one({"analysis_id": analysis_id})
    if not doc:
        raise HTTPException(404, "Not found")
    pdf = build_report(doc)
    return StreamingResponse(
        io.BytesIO(pdf),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="report-{analysis_id}.pdf"'},
    )


@router.get("/leaderboard")
async def leaderboard(limit: int = 20):
    try:
        db = get_db()
        cursor = db.analyses.find(
            {}, {"candidate": 1, "final_score": 1, "recommendation": 1, "job_title": 1, "analysis_id": 1, "created_at": 1}
        ).sort("final_score", -1).limit(limit)
        items = []
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            if isinstance(doc.get("created_at"), datetime):
                doc["created_at"] = doc["created_at"].isoformat()
            items.append(doc)
        return {"items": items}
    except Exception:
        return {"items": []}
