import { useState } from 'react';
import { motion } from 'framer-motion';
import { override } from '../api/client.js';
import RecommendationBadge from './RecommendationBadge.jsx';

export default function HROverridePanel({ analysis, onUpdated }) {
  const [score, setScore] = useState(analysis?.final_score ?? 0);
  const [reason, setReason] = useState('');
  const [rec, setRec] = useState(analysis?.recommendation || 'Maybe');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const save = async () => {
    if (!reason.trim()) { setMsg('Please add a reason for the override.'); return; }
    setSaving(true); setMsg('');
    try {
      const res = await override({
        analysis_id: analysis.analysis_id,
        new_score: Number(score),
        new_recommendation: rec,
        reason,
      });
      setMsg('Override saved.');
      onUpdated?.(res);
    } catch (e) {
      setMsg(e.response?.data?.detail || 'Failed to save override');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">HR Override Panel</h3>
        <RecommendationBadge value={rec} />
      </div>

      <div className="mt-4 grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Final Score: <span className="tabular-nums">{Number(score).toFixed(1)}</span></label>
          <input
            type="range" min="0" max="100" step="0.5"
            value={score}
            onChange={(e) => {
              const v = Number(e.target.value);
              setScore(v);
              setRec(v >= 75 ? 'Hire' : v >= 50 ? 'Maybe' : 'Reject');
            }}
            className="w-full mt-2 accent-brand-600"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Recommendation</label>
          <select
            value={rec}
            onChange={(e) => setRec(e.target.value)}
            className="mt-2 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <option>Hire</option>
            <option>Maybe</option>
            <option>Reject</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="text-sm font-medium">Override reason</label>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Strong portfolio compensates for missing certification."
          className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white shadow-soft hover:bg-brand-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Final Decision'}
        </button>
        {msg && <span className="text-sm text-slate-500">{msg}</span>}
      </div>
    </motion.div>
  );
}
