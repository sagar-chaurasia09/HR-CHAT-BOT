export default function SkillBadges({ items = [], variant = 'matched' }) {
  const cls =
    variant === 'matched'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200'
      : variant === 'missing'
      ? 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-900/30 dark:text-rose-200'
      : 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-200';
  if (!items.length) return <span className="text-sm text-slate-500">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <span key={s} className={`text-xs px-2 py-0.5 rounded-full ring-1 ${cls}`}>{s}</span>
      ))}
    </div>
  );
}
