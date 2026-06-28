import React from 'react';

export const Footer: React.FC = React.memo(() => {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/60 px-6 py-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 font-sans tracking-wide select-none">
      <div className="flex items-center gap-3">
        <span>© {new Date().getFullYear()} RPA Controls Corp.</span>
        <span className="text-slate-700">|</span>
        <span className="font-mono bg-slate-900/50 px-2 py-0.5 rounded border border-slate-800/40 text-slate-400">
          CLIENT SIDE ONLY
        </span>
      </div>

      <div className="flex items-center gap-4 mt-2 sm:mt-0 font-mono">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
          <span>Engine: <span className="text-slate-400">Telemetry Direct</span></span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span>Database: <span className="text-slate-400">50,000 Records Loaded</span></span>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
