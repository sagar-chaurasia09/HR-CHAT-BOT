import { motion } from 'framer-motion';

const map = {
  Hire:   { cls: 'bg-emerald-100 text-emerald-800 ring-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200', icon: '✓' },
  Maybe:  { cls: 'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-900/40 dark:text-amber-200', icon: '?' },
  Reject: { cls: 'bg-rose-100 text-rose-800 ring-rose-300 dark:bg-rose-900/40 dark:text-rose-200', icon: '✕' },
};

export default function RecommendationBadge({ value, large }) {
  const m = map[value] || map.Maybe;
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-2 rounded-full ring-1 ${m.cls} ${large ? 'px-4 py-1.5 text-sm font-semibold' : 'px-2.5 py-0.5 text-xs font-medium'}`}
    >
      <span>{m.icon}</span> {value}
    </motion.span>
  );
}
