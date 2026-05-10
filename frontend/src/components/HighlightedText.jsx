import { useMemo } from 'react';

function escape(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function HighlightedText({ text = '', matched = [], missing = [] }) {
  const html = useMemo(() => {
    if (!text) return '';
    let out = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const matchSet = matched.filter(Boolean).sort((a, b) => b.length - a.length);
    if (matchSet.length) {
      const re = new RegExp(`\\b(${matchSet.map(escape).join('|')})\\b`, 'gi');
      out = out.replace(re, '<span class="highlight-match">$1</span>');
    }
    return out.replace(/\n/g, '<br/>');
  }, [text, matched, missing]);

  return (
    <div className="prose prose-sm max-w-none dark:prose-invert text-sm leading-6 max-h-[500px] overflow-auto scrollbar-thin p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {missing.length > 0 && (
        <div className="mt-3 text-xs text-slate-500">
          Keywords not found in resume: {missing.map((m) => (
            <span key={m} className="highlight-miss mx-0.5">{m}</span>
          ))}
        </div>
      )}
    </div>
  );
}
