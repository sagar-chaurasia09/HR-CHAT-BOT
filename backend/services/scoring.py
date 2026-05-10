"""Scoring engine: skills, experience, education, certifications, projects, semantic similarity."""
from __future__ import annotations
import re
from functools import lru_cache
from typing import Iterable

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


COMMON_SKILLS = {
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "react", "angular", "vue", "node.js", "express", "django", "flask", "fastapi",
    "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "jenkins",
    "machine learning", "deep learning", "nlp", "computer vision", "tensorflow",
    "pytorch", "scikit-learn", "pandas", "numpy", "spark", "hadoop", "kafka",
    "git", "ci/cd", "agile", "scrum", "rest", "graphql", "microservices",
    "html", "css", "tailwind", "linux", "bash", "data analysis", "tableau",
    "power bi", "excel", "communication", "leadership", "management",
    "hr coordination", "recruitment", "analytics", "problem solving",
    "team management", "stakeholder management",
}

CERT_PATTERNS = [
    r"aws certified[^\n,]*",
    r"azure[\s\-]?(?:fundamentals|administrator|developer|architect)[^\n,]*",
    r"google cloud[^\n,]*",
    r"pmp", r"scrum master", r"csm", r"cissp", r"comptia[^\n,]*",
    r"oracle certified[^\n,]*", r"cisco certified[^\n,]*",
    r"certified [a-z ]{3,40}",
]

EDU_KEYWORDS = [
    "phd", "doctorate", "ph.d", "m.tech", "mtech", "ms ", "m.s", "msc", "m.sc",
    "mba", "b.tech", "btech", "bs ", "b.s", "bsc", "b.sc", "bachelor", "master",
]


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").lower()


def extract_skills(text: str, jd_text: str | None = None) -> list[str]:
    t = _norm(text)
    found = {s for s in COMMON_SKILLS if re.search(r"\b" + re.escape(s) + r"\b", t)}
    if jd_text:
        for token in re.findall(r"[A-Za-z][A-Za-z0-9+#.\-]{1,30}", jd_text):
            tl = token.lower()
            if len(tl) >= 3 and tl in t and tl not in {"the", "and", "for", "with", "you", "are", "our"}:
                found.add(tl)
    return sorted(found)


def extract_certifications(text: str) -> list[str]:
    t = _norm(text)
    out = []
    for pat in CERT_PATTERNS:
        for m in re.finditer(pat, t):
            v = m.group(0).strip()
            if v not in out:
                out.append(v)
    return out


def extract_experience_years(text: str) -> float:
    t = _norm(text)
    years = 0.0
    for m in re.finditer(r"(\d{1,2})\s*\+?\s*(?:years|yrs)", t):
        years = max(years, float(m.group(1)))
    # Fallback: count year ranges 2018-2024
    if years == 0:
        ranges = re.findall(r"(20\d{2})\s*[-–to]+\s*(20\d{2}|present|current)", t)
        total = 0
        for a, b in ranges:
            b_year = 2026 if b in ("present", "current") else int(b)
            total += max(0, b_year - int(a))
        years = float(total)
    return years


def extract_education_level(text: str) -> int:
    t = _norm(text)
    if any(k in t for k in ["phd", "doctorate", "ph.d"]):
        return 4
    if any(k in t for k in ["mba", "m.tech", "mtech", "ms ", "m.s", "msc", "m.sc", "master"]):
        return 3
    if any(k in t for k in ["b.tech", "btech", "bs ", "b.s", "bsc", "b.sc", "bachelor"]):
        return 2
    if "diploma" in t:
        return 1
    return 0


def extract_projects(text: str) -> list[str]:
    t = text or ""
    lines = []
    capture = False
    for raw in t.splitlines():
        line = raw.strip()
        if re.match(r"^projects?\b", line, re.I):
            capture = True
            continue
        if capture:
            if re.match(r"^(experience|education|skills|certifications|achievements)\b", line, re.I):
                break
            if line:
                lines.append(line)
    return lines[:20]


def semantic_similarity(a: str, b: str) -> float:
    a = (a or " ").strip() or " "
    b = (b or " ").strip() or " "
    vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), max_features=5000)
    try:
        m = vec.fit_transform([a, b])
        sim = float(cosine_similarity(m[0], m[1])[0][0])
    except ValueError:
        return 0.0
    return max(0.0, min(1.0, sim))


def skills_score(resume_skills: list[str], jd_skills: list[str]) -> tuple[float, list[str], list[str]]:
    if not jd_skills:
        return 70.0, resume_skills[:10], []
    rs = set(resume_skills)
    js = set(jd_skills)
    matched = sorted(rs & js)
    missing = sorted(js - rs)
    score = 100.0 * len(matched) / max(1, len(js))
    return round(score, 2), matched, missing


def jd_skills(jd_text: str) -> list[str]:
    t = _norm(jd_text)
    return sorted({s for s in COMMON_SKILLS if re.search(r"\b" + re.escape(s) + r"\b", t)})


def experience_score(years: float, required: float = 3.0) -> float:
    if required <= 0:
        return 80.0
    pct = min(years / required, 1.5)
    return round(min(100.0, pct * 80.0 + 20.0 if years > 0 else 0.0), 2)


def education_score(level: int) -> float:
    return {0: 30.0, 1: 50.0, 2: 75.0, 3: 90.0, 4: 100.0}.get(level, 50.0)


def cert_score(certs: list[str]) -> float:
    if not certs:
        return 40.0
    return round(min(100.0, 50.0 + len(certs) * 15.0), 2)


def project_score(projects: list[str]) -> float:
    if not projects:
        return 40.0
    return round(min(100.0, 50.0 + len(projects) * 8.0), 2)


def required_years_from_jd(jd: str) -> float:
    m = re.search(r"(\d{1,2})\s*\+?\s*(?:years|yrs)", _norm(jd))
    return float(m.group(1)) if m else 3.0


def confidence_level(scores: dict) -> str:
    spread = max(scores.values()) - min(scores.values())
    avg = sum(scores.values()) / len(scores)
    if avg >= 75 and spread < 30:
        return "High"
    if avg >= 55:
        return "Medium"
    return "Low"


def recommendation(final_score: float) -> str:
    if final_score >= 75:
        return "Hire"
    if final_score >= 50:
        return "Maybe"
    return "Reject"
