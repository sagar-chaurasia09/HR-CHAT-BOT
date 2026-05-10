import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const sections = [
  { key: 'technical', label: 'Technical' },
  { key: 'hr', label: 'HR' },
  { key: 'problem_solving', label: 'Problem Solving' },
  { key: 'behavioral', label: 'Behavioral' },
];

export default function InterviewQuestions({ data }) {
  const [active, setActive] = useState('technical');
  if (!data) return null;
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">AI Interview Questions</h3>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {sections.map((s) => (
          <button
            key={s.key}
            onClick={() => setActive(s.key)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${
              active === s.key
                ? 'bg-brand-600 text-white shadow-soft'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.ul
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="mt-4 space-y-2"
        >
          {(data[active] || []).map((q, i) => (
            <li key={i} className="text-sm flex gap-2">
              <span className="text-brand-600 font-semibold">{i + 1}.</span>
              <span>{q}</span>
            </li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  );
}
