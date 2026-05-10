import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analyzeResume, leaderboard } from '../api/client.js';
import UploadForm from '../components/UploadForm.jsx';
import ScoreCard from '../components/ScoreCard.jsx';
import RecommendationBadge from '../components/RecommendationBadge.jsx';
import ConfidenceMeter from '../components/ConfidenceMeter.jsx';
import ScorePie from '../components/ScorePie.jsx';
import ExplainableAI from '../components/ExplainableAI.jsx';
import CandidateAnalysisCard from '../components/CandidateAnalysisCard.jsx';
import InterviewQuestions from '../components/InterviewQuestions.jsx';
import HROverridePanel from '../components/HROverridePanel.jsx';
import HighlightedText from '../components/HighlightedText.jsx';
import { reportUrl } from '../api/client.js';

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [board, setBoard] = useState([]);

  const refreshBoard = async () => {
    try { setBoard(await leaderboard()); } catch { /* db optional */ }
  };

  useEffect(() => { refreshBoard(); }, []);

  const onSubmit = async (payload) => {
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await analyzeResume(payload);
      setResult(data);
      refreshBoard();
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 text-white p-6 shadow-soft"
      >
        <h1 className="text-2xl font-bold">AI HR ATS Dashboard</h1>
        <p className="text-brand-100 text-sm mt-1">Upload a resume and a JD to score candidates with semantic AI matching, explainability, and interview prep.</p>
      </motion.div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <UploadForm onSubmit={onSubmit} loading={loading} />
        </div>
        <div className="lg:col-span-3 space-y-6">
          {loading && <LoadingSkeleton />}
          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-200 p-4 border border-rose-200 dark:border-rose-800 text-sm">
              {error}
            </div>
          )}
          {result && <ResultView data={result} onUpdated={(u) => setResult({ ...result, ...u })} />}
          {!loading && !result && <Leaderboard items={board} />}
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(4)].map((_, i) => <div key={i} className="h-20 rounded-2xl shimmer" />)}
    </div>
  );
}

function ResultView({ data, onUpdated }) {
  const b = data.breakdown || {};
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs text-slate-500">Candidate</div>
          <div className="text-lg font-semibold">{data.candidate?.name || data.candidate?.filename}</div>
          <div className="text-xs text-slate-500">{data.candidate?.email}</div>
        </div>
        <div className="flex items-center gap-3">
          <RecommendationBadge value={data.recommendation} large />
          <a
            href={reportUrl(data.analysis_id)}
            className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm hover:bg-slate-200 dark:hover:bg-slate-700"
            target="_blank" rel="noreferrer"
          >
            ⬇ Download PDF
          </a>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        <ScoreCard label="Final ATS" value={data.final_score} sub="Weighted final score" />
        <ScoreCard label="JD Match" value={b.jd_match_score} sub="Skills + semantics" />
        <ScoreCard label="Skills" value={b.skills_score} />
        <ScoreCard label="Semantic" value={b.semantic_similarity_score} />
      </div>
      <div className="grid md:grid-cols-4 gap-3">
        <ScoreCard label="Experience" value={b.experience_score} />
        <ScoreCard label="Education" value={b.education_score} />
        <ScoreCard label="Certifications" value={b.certification_score} />
        <ScoreCard label="Projects" value={b.project_score} />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2"><ScorePie breakdown={b} /></div>
        <ConfidenceMeter value={data.confidence_level} />
      </div>

      <ExplainableAI data={data.explainable_ai} />
      <CandidateAnalysisCard analysis={data} />
      <InterviewQuestions data={data.interview_questions} />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft">
        <h3 className="text-lg font-semibold mb-3">Resume with Matched Keywords</h3>
        <HighlightedText
          text={data.resume_text || ''}
          matched={data.matched_skills || []}
          missing={data.missing_skills || []}
        />
      </div>

      <HROverridePanel analysis={data} onUpdated={onUpdated} />
    </div>
  );
}

function Leaderboard({ items }) {
  if (!items?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
        Upload a resume and a JD to see your first analysis here.
      </div>
    );
  }
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft">
      <h3 className="text-lg font-semibold mb-3">🏆 Leaderboard</h3>
      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <th className="py-2">#</th><th>Candidate</th><th>Role</th><th>Score</th><th>Result</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={it.analysis_id} className="border-b border-slate-100 dark:border-slate-800/60">
                <td className="py-2 font-medium">{i + 1}</td>
                <td>{it.candidate?.name || it.candidate?.filename}</td>
                <td className="text-slate-500">{it.job_title}</td>
                <td className="font-semibold">{Number(it.final_score || 0).toFixed(1)}</td>
                <td><RecommendationBadge value={it.recommendation} /></td>
                <td><Link className="text-brand-600 hover:underline" to={`/candidates/${it.analysis_id}`}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
