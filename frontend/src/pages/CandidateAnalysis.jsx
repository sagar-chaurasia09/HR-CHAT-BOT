import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { listAnalyses, getAnalysis, reportUrl } from '../api/client.js';
import RecommendationBadge from '../components/RecommendationBadge.jsx';
import ScoreCard from '../components/ScoreCard.jsx';
import ScorePie from '../components/ScorePie.jsx';
import ExplainableAI from '../components/ExplainableAI.jsx';
import CandidateAnalysisCard from '../components/CandidateAnalysisCard.jsx';
import InterviewQuestions from '../components/InterviewQuestions.jsx';

export default function CandidateAnalysis() {
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [compare, setCompare] = useState([]);

  useEffect(() => { (async () => setItems(await listAnalyses().catch(() => [])))(); }, []);
  useEffect(() => {
    if (!id) return;
    getAnalysis(id).then(setSelected).catch(() => setSelected(null));
  }, [id]);

  const toggleCompare = (it) => {
    setCompare((arr) => {
      const exists = arr.find((a) => a.analysis_id === it.analysis_id);
      if (exists) return arr.filter((a) => a.analysis_id !== it.analysis_id);
      return arr.length >= 4 ? arr : [...arr, it];
    });
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-soft h-fit">
        <h2 className="font-semibold mb-3">Candidates</h2>
        {items.length === 0 && <div className="text-sm text-slate-500">No analyses yet.</div>}
        <ul className="space-y-2 max-h-[70vh] overflow-auto scrollbar-thin">
          {items.map((it) => (
            <li key={it.analysis_id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!compare.find((c) => c.analysis_id === it.analysis_id)}
                onChange={() => toggleCompare(it)}
              />
              <Link
                to={`/candidates/${it.analysis_id}`}
                className={`flex-1 px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${id === it.analysis_id ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
              >
                <div className="font-medium">{it.candidate?.name || it.candidate?.filename}</div>
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  {it.job_title} · {Number(it.final_score || 0).toFixed(1)}
                  <RecommendationBadge value={it.recommendation} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <section className="lg:col-span-8 space-y-6">
        {compare.length >= 2 && <CompareTable items={compare} />}
        {!selected && (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
            Select a candidate from the list to see full analysis.
          </div>
        )}
        {selected && <Detail data={selected} />}
      </section>
    </div>
  );
}

function CompareTable({ items }) {
  const fields = ['skills_score', 'experience_score', 'education_score', 'certification_score', 'project_score', 'semantic_similarity_score', 'jd_match_score'];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft overflow-auto">
      <h3 className="font-semibold mb-3">Multi-candidate Comparison</h3>
      <table className="w-full text-sm min-w-[600px]">
        <thead>
          <tr className="text-left text-slate-500">
            <th className="py-2">Metric</th>
            {items.map((it) => <th key={it.analysis_id}>{it.candidate?.name || it.candidate?.filename}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-slate-200 dark:border-slate-800">
            <td className="py-2 font-medium">Final ATS</td>
            {items.map((it) => <td key={it.analysis_id}>{Number(it.final_score || 0).toFixed(1)}</td>)}
          </tr>
          {fields.map((f) => (
            <tr key={f} className="border-t border-slate-100 dark:border-slate-800/60">
              <td className="py-2 capitalize">{f.replace(/_/g, ' ')}</td>
              {items.map((it) => <td key={it.analysis_id}>{Number(it.breakdown?.[f] || 0).toFixed(1)}</td>)}
            </tr>
          ))}
          <tr className="border-t border-slate-200 dark:border-slate-800">
            <td className="py-2 font-medium">Recommendation</td>
            {items.map((it) => <td key={it.analysis_id}><RecommendationBadge value={it.recommendation} /></td>)}
          </tr>
        </tbody>
      </table>
    </motion.div>
  );
}

function Detail({ data }) {
  const b = data.breakdown || {};
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs text-slate-500">Candidate</div>
          <div className="text-xl font-semibold">{data.candidate?.name || data.candidate?.filename}</div>
          <div className="text-xs text-slate-500">{data.job_title}</div>
        </div>
        <div className="flex items-center gap-3">
          <RecommendationBadge value={data.recommendation} large />
          <a href={reportUrl(data.analysis_id)} target="_blank" rel="noreferrer"
             className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm hover:bg-slate-200 dark:hover:bg-slate-700">⬇ PDF</a>
        </div>
      </div>
      <div className="grid md:grid-cols-4 gap-3">
        <ScoreCard label="Final ATS" value={data.final_score} />
        <ScoreCard label="JD Match" value={b.jd_match_score} />
        <ScoreCard label="Skills" value={b.skills_score} />
        <ScoreCard label="Semantic" value={b.semantic_similarity_score} />
      </div>
      <ScorePie breakdown={b} />
      <ExplainableAI data={data.explainable_ai} />
      <CandidateAnalysisCard analysis={data} />
      <InterviewQuestions data={data.interview_questions} />
    </div>
  );
}
