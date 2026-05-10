"""LLM-backed analysis with offline fallback so the system runs without API keys."""
from __future__ import annotations
import json
import os
from typing import Any

from dotenv import load_dotenv

load_dotenv()

PROVIDER = os.getenv("LLM_PROVIDER", "anthropic").lower()
ANTHROPIC_KEY = os.getenv("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "claude-opus-4-7")


def _llm_available() -> bool:
    return bool(PROVIDER == "anthropic" and ANTHROPIC_KEY)


def _call_llm(prompt: str) -> str:
    try:
        if PROVIDER == "anthropic" and ANTHROPIC_KEY:
            import anthropic
            client = anthropic.Anthropic(api_key=ANTHROPIC_KEY)
            resp = client.messages.create(
                model=ANTHROPIC_MODEL,
                max_tokens=2048,
                temperature=0.4,
                messages=[{"role": "user", "content": prompt}],
            )
            parts = []
            for block in resp.content:
                text = getattr(block, "text", None)
                if text:
                    parts.append(text)
            return "".join(parts)
    except Exception as e:
        return f"__ERROR__:{e}"
    return ""


def _parse_json(s: str) -> dict | None:
    if not s or s.startswith("__ERROR__"):
        return None
    s = s.strip()
    if s.startswith("```"):
        s = s.strip("`")
        s = s.split("\n", 1)[1] if "\n" in s else s
        if s.endswith("```"):
            s = s[:-3]
    start = s.find("{")
    end = s.rfind("}")
    if start == -1 or end == -1:
        return None
    try:
        return json.loads(s[start:end + 1])
    except Exception:
        return None


def candidate_insights(resume: str, jd: str, matched: list[str], missing: list[str]) -> dict[str, Any]:
    """Returns: strengths, weaknesses, missing_skills, career_insights."""
    if _llm_available():
        prompt = f"""You are an expert HR analyst. Analyze the candidate against the job description.
Return STRICT JSON with keys: strengths (list of 3-5 strings), weaknesses (list of 3-5 strings),
missing_skills (list of strings), career_insights (string).

JOB DESCRIPTION:
{jd[:4000]}

RESUME:
{resume[:6000]}

Matched skills: {', '.join(matched) or 'none'}
Missing skills: {', '.join(missing) or 'none'}

Output JSON only."""
        parsed = _parse_json(_call_llm(prompt))
        if parsed:
            return {
                "strengths": parsed.get("strengths", [])[:6],
                "weaknesses": parsed.get("weaknesses", [])[:6],
                "missing_skills": parsed.get("missing_skills", missing)[:20],
                "career_insights": parsed.get("career_insights", ""),
            }

    # offline heuristic fallback
    strengths = [f"Strong in {s}" for s in matched[:4]] or ["Domain-relevant background"]
    weaknesses = [f"Limited evidence of {s}" for s in missing[:4]] or ["No major gaps detected"]
    insight = (
        f"Candidate matches {len(matched)} of the JD's key skills."
        f" {'Likely a strong fit.' if len(matched) >= len(missing) else 'Some critical gaps remain.'}"
    )
    return {
        "strengths": strengths,
        "weaknesses": weaknesses,
        "missing_skills": missing[:20],
        "career_insights": insight,
    }


def interview_questions(resume: str, jd: str) -> dict[str, list[str]]:
    if _llm_available():
        prompt = f"""Generate interview questions tailored to the candidate's resume and the JD.
Return STRICT JSON with keys: technical (list of 5), hr (list of 4),
problem_solving (list of 4), behavioral (list of 4). Each is a list of question strings.

JD:
{jd[:3000]}

RESUME:
{resume[:5000]}

Output JSON only."""
        parsed = _parse_json(_call_llm(prompt))
        if parsed and all(k in parsed for k in ("technical", "hr", "problem_solving", "behavioral")):
            return {k: list(parsed[k])[:6] for k in ("technical", "hr", "problem_solving", "behavioral")}

    return {
        "technical": [
            "Walk me through a recent project — what was your specific contribution?",
            "Which technologies in your resume are you most proficient with, and why?",
            "Describe a complex technical problem you solved and the trade-offs you considered.",
            "How do you approach writing testable, maintainable code?",
            "Explain a system you designed end-to-end.",
        ],
        "hr": [
            "Why are you considering a change at this point in your career?",
            "What are your salary expectations and notice period?",
            "What kind of work environment helps you do your best work?",
            "Where do you see yourself in 3 years?",
        ],
        "problem_solving": [
            "Describe a time a project deadline slipped — what did you do?",
            "How do you prioritize when given multiple urgent tasks?",
            "Walk me through how you debug an unfamiliar production issue.",
            "Give an example of a decision you made with incomplete information.",
        ],
        "behavioral": [
            "Tell me about a conflict with a teammate and how you handled it.",
            "Describe a time you received critical feedback. What did you do with it?",
            "Tell me about a time you led without authority.",
            "Describe a failure and what you learned from it.",
        ],
    }


def explainable_ai(
    recommendation: str,
    matched: list[str],
    missing: list[str],
    breakdown: dict[str, float],
    confidence: str,
) -> dict[str, Any]:
    top_gaps = missing[:5]
    reason = ""
    if recommendation == "Hire":
        reason = (
            f"The candidate is recommended for hire because they match {len(matched)} key skills "
            f"({', '.join(matched[:5]) or 'core requirements'}) and meet experience and education thresholds."
        )
    elif recommendation == "Maybe":
        reason = (
            f"The candidate is borderline: they cover {len(matched)} relevant skills but show gaps in "
            f"{', '.join(top_gaps) or 'a few areas'}. A screening interview is advised."
        )
    else:
        reason = (
            f"The candidate was rejected because the resume lacks {', '.join(top_gaps) or 'multiple JD requirements'} "
            f"and overall scoring fell below the hire threshold."
        )

    return {
        "reason": reason,
        "matched_skills": matched,
        "missing_skills": missing,
        "missing_certifications": [c for c in missing if "certified" in c.lower()],
        "missing_experience": [s for s in missing if any(k in s.lower() for k in ("experience", "management", "leadership"))],
        "breakdown": breakdown,
        "confidence": confidence,
    }
