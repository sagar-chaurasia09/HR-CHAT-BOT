# AI HR ATS System

Production-grade AI-powered Applicant Tracking System with semantic resume scoring, explainable AI, and HR override workflow.

## Stack
- **Frontend:** React + Vite, Tailwind CSS, Framer Motion, Recharts
- **Backend:** FastAPI, MongoDB (Motor), Sentence Transformers, LangChain
- **AI:** Anthropic Claude (with offline heuristic fallback)

## Run

### Backend
```bash
cd backend
cp .env.example .env       # set MONGO_URI and (optional) ANTHROPIC_API_KEY
pip install -r requirements.txt
uvicorn main:app --reload
```
API: http://localhost:8000  ·  Docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173 (proxies `/api` → 8000)

## Endpoints
- `GET  /api/health`
- `POST /api/analyze` — multipart: `file`, `job_description`, `job_title`
- `POST /api/override` — `{ analysis_id, new_score, new_recommendation?, reason }`
- `GET  /api/analyses` — list
- `GET  /api/analyses/{id}` — detail
- `GET  /api/analyses/{id}/report` — PDF report
- `GET  /api/leaderboard`

## Notes
- MongoDB optional in dev — analyses still return; persistence/listing requires Mongo.
- Without LLM keys, the system uses deterministic heuristics for insights, questions, and explanations.
- Scoring weights: Skills 30%, Semantic 25%, Experience 20%, Education 10%, Certifications 8%, Projects 7%.
- Recommendation thresholds: ≥75 Hire, 50–74 Maybe, <50 Reject.
