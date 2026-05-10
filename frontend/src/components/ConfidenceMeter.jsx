import { motion } from 'framer-motion';

const map = { High: 0.92, Medium: 0.6, Low: 0.3 };
const color = { High: 'bg-emerald-500', Medium: 'bg-amber-500', Low: 'bg-rose-500' };

export default function ConfidenceMeter({ value = 'Medium' }) {
  const v = map[value] ?? 0.5;
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-soft">
      <div className="flex items-center justify-between text-sm">
        <div className="text-slate-500">AI Confidence</div>
        <div className="font-medium">{value}</div>
      </div>
      <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${v * 100}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full ${color[value] || 'bg-amber-500'}`}
        />
      </div>
    </div>
  );
}
