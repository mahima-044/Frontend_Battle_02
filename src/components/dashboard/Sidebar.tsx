import React from 'react';

export const Sidebar: React.FC = React.memo(() => {
  return (
    <aside className="w-full lg:w-64 bg-slate-900/40 border-r border-slate-800 p-5 flex flex-col gap-6 select-none">
      {/* Search (Disabled) */}
      <div className="space-y-2">
        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
          Search Database
        </label>
        <div className="relative">
          <input
            type="text"
            disabled
            placeholder="Search projects..."
            className="w-full bg-slate-950/50 border border-slate-800/80 rounded-lg px-3 py-2 text-xs text-slate-500 placeholder-slate-600 cursor-not-allowed font-sans focus:outline-none"
          />
          <span className="absolute right-3 top-2.5 text-xs text-slate-600">🔍</span>
        </div>
        <p className="text-[9px] text-slate-500 italic font-sans">Search disabled in Sprint 2A</p>
      </div>

      <div className="h-[1px] bg-slate-800/60" />

      {/* Filters (Disabled) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
            Filters
          </label>
          <span className="text-[9px] text-slate-500 italic font-sans">Sprint 2B Integration</span>
        </div>

        {/* Industry Filter Placeholder */}
        <div className="space-y-1.5 opacity-50 cursor-not-allowed">
          <span className="text-[10px] text-slate-300 font-medium font-sans">Industry</span>
          <div className="flex flex-col gap-1 text-[11px] text-slate-400">
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled className="rounded border-slate-800 text-cyan-500 bg-slate-950/40" />
              Finance
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled className="rounded border-slate-800 text-cyan-500 bg-slate-950/40" />
              Healthcare
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled className="rounded border-slate-800 text-cyan-500 bg-slate-950/40" />
              Manufacturing
            </label>
          </div>
        </div>

        {/* Status Filter Placeholder */}
        <div className="space-y-1.5 opacity-50 cursor-not-allowed">
          <span className="text-[10px] text-slate-300 font-medium font-sans">Project Status</span>
          <div className="flex flex-col gap-1 text-[11px] text-slate-400">
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled className="rounded border-slate-800 text-cyan-500 bg-slate-950/40" />
              Active
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled className="rounded border-slate-800 text-cyan-500 bg-slate-950/40" />
              Completed
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled className="rounded border-slate-800 text-cyan-500 bg-slate-950/40" />
              Planned
            </label>
          </div>
        </div>
      </div>

      <div className="h-[1px] bg-slate-800/60" />

      {/* Legend */}
      <div className="space-y-2">
        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
          Project Status Legend
        </label>
        <div className="flex flex-col gap-1.5 text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </span>
            Active Telemetry Online
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            </span>
            Completed System Check
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            </span>
            Planned / Inactive
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="mt-auto bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 space-y-2">
        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
          System Info
        </span>
        <div className="space-y-1 text-[10px] text-slate-500 font-mono">
          <div>Engine: <span className="text-slate-300">RPA telemetry v1</span></div>
          <div>CSV Load: <span className="text-slate-300">50k Projects</span></div>
          <div>Heap Node: <span className="text-slate-300">Client Memory</span></div>
          <div>State Pub/Sub: <span className="text-slate-300">O(1) maps</span></div>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';
