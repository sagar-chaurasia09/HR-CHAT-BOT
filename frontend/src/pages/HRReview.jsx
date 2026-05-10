import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listAnalyses, getAnalysis } from '../api/client.js';
import RecommendationBadge from '../components/RecommendationBadge.jsx';
import HROverridePanel from '../components/HROverridePanel.jsx';
import ExplainableAI from '../components/ExplainableAI.jsx';
import ScoreCard from '../components/ScoreCard.jsx';

export default function HRReview() {
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [data, setData] = useState(null);

  useEffect(() => { listAnalyses().then(setItems).catch(() => setItems([])); }, []);
  useEffect(() => { if (id) getAnalysis(id).then(setData).catch(() => setData(null)); }, [id]);

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-soft h-fit">
        <h2 className="font-semibold mb-3">Pending Reviews</h2>
        <ul className="space-y-1 max-h-[70vh] overflow-auto scrollbar-thin">
          {items.map((it) => (
            <li key={it.analysis_id}>
              <Link to={`/review/${it.analysis_id}`}
                    className={`block px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${id === it.analysis_id ? 'bg-slate-100 dark:bg-slate-800' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{it.candidate?.name || it.candidate?.filename}</span>
                  <RecommendationBadge value={it.recommendation} />
                </div>
                <div className="text-xs text-slate-500">{it.job_title} · {Number(it.final_score || 0).toFixed(1)}</div>
              </Link>
            </li>
          ))}
          {items.length === 0 && <li className="text-sm text-slate-500 px-3 py-2">No items yet.</li>}
        </ul>
      </aside>

      <section className="lg:col-span-8 space-y-6">
        {!data && (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
            Pick a candidate to review and override scores.
          </div>
        )}
        {data && (
          <>
            <div className="grid md:grid-cols-3 gap-3">
              <ScoreCard label="AI Final" value={data.final_score} />
              <ScoreCard label="JD Match" value={data.breakdown?.jd_match_score} />
              <ScoreCard label="Skills" value={data.breakdown?.skills_score} />
            </div>
            <ExplainableAI data={data.explainable_ai} />
            <HROverridePanel analysis={data} onUpdated={(u) => setData({ ...data, ...u })} />
            {data.hr_override && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft text-sm">
                <div className="font-semibold mb-2">Override History</div>
                <div className="text-slate-500">Score: {data.hr_override.score} · {data.hr_override.recommendation} · {data.hr_override.at}</div>
                <div className="mt-2">{data.hr_override.reason}</div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
