import { motion } from 'framer-motion';

const colorFor = (v) =>
  v >= 75 ? 'from-emerald-500 to-emerald-600'
  : v >= 50 ? 'from-amber-500 to-amber-600'
  : 'from-rose-500 to-rose-600';

export default function ScoreCard({ label, value, sub }) {
  const v = Math.max(0, Math.min(100, Number(value || 0)));
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-lg font-semibold tabular-nums">{v.toFixed(1)}</div>
      </div>
      <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${v}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${colorFor(v)}`}
        />
      </div>
      {sub && <div className="mt-2 text-xs text-slate-500">{sub}</div>}
    </motion.div>
  );
}
