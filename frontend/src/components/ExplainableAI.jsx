import { motion } from 'framer-motion';
import SkillBadges from './SkillBadges.jsx';

export default function ExplainableAI({ data }) {
  if (!data) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft"
    >
      <div className="flex items-center gap-2">
        <span className="text-xs uppercase tracking-wider text-brand-700 dark:text-brand-100 bg-brand-50 dark:bg-brand-900/40 px-2 py-0.5 rounded-full">Explainable AI</span>
        <span className="text-xs text-slate-500">Confidence: {data.confidence}</span>
      </div>
      <p className="mt-3 text-sm leading-relaxed">{data.reason}</p>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <div>
          <div className="text-xs font-medium text-slate-500 mb-1">Matched skills</div>
          <SkillBadges items={data.matched_skills} variant="matched" />
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500 mb-1">Missing skills</div>
          <SkillBadges items={data.missing_skills} variant="missing" />
        </div>
        {data.missing_certifications?.length > 0 && (
          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">Missing certifications</div>
            <SkillBadges items={data.missing_certifications} variant="missing" />
          </div>
        )}
        {data.missing_experience?.length > 0 && (
          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">Missing experience</div>
            <SkillBadges items={data.missing_experience} variant="missing" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
