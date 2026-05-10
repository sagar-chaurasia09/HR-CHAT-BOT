import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Dashboard from './pages/Dashboard.jsx';
import CandidateAnalysis from './pages/CandidateAnalysis.jsx';
import HRReview from './pages/HRReview.jsx';

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <div className="min-h-full text-slate-800 dark:text-slate-100">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <motion.div
              initial={{ rotate: -10, scale: 0.9 }}
              animate={{ rotate: 0, scale: 1 }}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-900 grid place-items-center text-white font-bold shadow-soft"
            >
              A
            </motion.div>
            <div>
              <div className="font-semibold leading-tight">AI HR ATS</div>
              <div className="text-xs text-slate-500">Smart resume scoring</div>
            </div>
          </Link>
          <nav className="flex items-center gap-1">
            <NavTab to="/">Dashboard</NavTab>
            <NavTab to="/candidates">Candidates</NavTab>
            <NavTab to="/review">HR Review</NavTab>
            <button
              onClick={() => setDark((v) => !v)}
              className="ml-2 px-3 py-1.5 rounded-lg text-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {dark ? '☀ Light' : '🌙 Dark'}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/candidates" element={<CandidateAnalysis />} />
          <Route path="/candidates/:id" element={<CandidateAnalysis />} />
          <Route path="/review" element={<HRReview />} />
          <Route path="/review/:id" element={<HRReview />} />
        </Routes>
      </main>
    </div>
  );
}

function NavTab({ to, children }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `px-3 py-1.5 rounded-lg text-sm transition ${
          isActive
            ? 'bg-brand-600 text-white shadow-soft'
            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
        }`
      }
    >
      {children}
    </NavLink>
  );
}
