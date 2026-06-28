import React from 'react';

interface StatusBarProps {
  isPaused: boolean;
  totalRecords: number;
}

export const StatusBar: React.FC<StatusBarProps> = React.memo(({ isPaused, totalRecords }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-900/30 border border-slate-800/80 rounded-xl p-4 text-[11px] font-mono select-none">
      {/* Live status indicator */}
      <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/60 rounded-lg px-3 py-2">
        <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
        <span className="text-slate-400">Stream Status:</span>
        <span className={isPaused ? 'text-amber-400' : 'text-emerald-400'}>{isPaused ? 'PAUSED' : 'STREAMING'}</span>
      </div>

      {/* Connection link status */}
      <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/60 rounded-lg px-3 py-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <span className="text-slate-400">Connection:</span>
        <span className="text-emerald-400">CONNECTED</span>
      </div>

      {/* Store status check */}
      <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/60 rounded-lg px-3 py-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <span className="text-slate-400">Store Engine:</span>
        <span className="text-emerald-400">READY (O(1))</span>
      </div>

      {/* Scheduler status check */}
      <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/60 rounded-lg px-3 py-2">
        <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-emerald-500'}`} />
        <span className="text-slate-400">Scheduler:</span>
        <span className={isPaused ? 'text-amber-400' : 'text-emerald-400'}>{isPaused ? 'IDLE' : 'RUNNING'}</span>
      </div>

      {/* CSV records loaded count */}
      <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/60 rounded-lg px-3 py-2 col-span-2 sm:col-span-1">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <span className="text-slate-400">CSV Loaded:</span>
        <span className="text-emerald-400">{totalRecords.toLocaleString()} Rows</span>
      </div>
    </div>
  );
});

StatusBar.displayName = 'StatusBar';
