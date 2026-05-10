import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function UploadForm({ onSubmit, loading }) {
  const [jd, setJd] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  const submit = (e) => {
    e.preventDefault();
    if (!file || !jd.trim()) return;
    onSubmit({ file, jobDescription: jd, jobTitle: title });
  };

  return (
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 rounded-2xl shadow-soft border border-slate-200 dark:border-slate-800 p-6 space-y-5"
    >
      <div>
        <label className="text-sm font-medium">Job Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Senior Backend Engineer"
          className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div>
        <label className="text-sm font-medium">Job Description</label>
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={6}
          placeholder="Paste the JD here..."
          className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-brand-500"
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium">Resume (PDF / DOCX / TXT)</label>
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault(); setDrag(false);
            if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`mt-1 cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition ${
            drag ? 'border-brand-500 bg-brand-50 dark:bg-slate-800' : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
          {file ? (
            <div className="text-sm">
              <div className="font-medium">{file.name}</div>
              <div className="text-slate-500">{(file.size / 1024).toFixed(1)} KB · click to change</div>
            </div>
          ) : (
            <div className="text-slate-500 text-sm">
              <div className="text-2xl mb-1">📄</div>
              Drop a file here, or click to browse
            </div>
          )}
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        disabled={!file || !jd || loading}
        className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-medium shadow-soft hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {loading ? 'Analyzing…' : 'Run AI Analysis'}
      </motion.button>
    </motion.form>
  );
}
