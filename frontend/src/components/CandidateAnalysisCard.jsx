import { motion } from 'framer-motion';

export default function CandidateAnalysisCard({ analysis }) {
  if (!analysis) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft"
    >
      <h3 className="text-lg font-semibold">Candidate Analysis</h3>
      <div className="grid md:grid-cols-2 gap-6 mt-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Strengths</div>
          <ul className="list-disc list-inside text-sm space-y-1">
            {(analysis.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Weaknesses</div>
          <ul className="list-disc list-inside text-sm space-y-1">
            {(analysis.weaknesses || []).map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      </div>
      {analysis.career_insights && (
        <div className="mt-5">
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Career Insights</div>
          <p className="text-sm leading-relaxed">{analysis.career_insights}</p>
        </div>
      )}
    </motion.div>
  );
}
