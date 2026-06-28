import React, { useEffect, useState } from 'react';

interface HeaderProps {
  isPaused: boolean;
  onTogglePause: () => void;
  onToggleAnalytics: () => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({ isPaused, onTogglePause, onToggleAnalytics }) => {
  const [lastUpdate, setLastUpdate] = useState<string>('Just now');

  useEffect(() => {
    if (isPaused) return;
    
    // Simple mock update ticker
    const timer = setInterval(() => {
      setLastUpdate(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <header className="border-b border-slate-800 bg-slate-900/40 backdrop-blur-md sticky top-0 z-30 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-cyan-400 font-mono font-bold text-sm">R</span>
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-100 font-mono tracking-tight">
            RPA MONITOR
          </h1>
          <p className="text-[10px] text-slate-400 font-sans tracking-wide">
            ENTERPRISE CONTROL DESK
          </p>
        </div>
      </div>

      {/* Stream Controls and Status */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Status Indicators */}
        <div className="flex items-center gap-4 bg-slate-950/40 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
          <div className="flex items-center gap-2">
            <span className={`relative flex h-2 w-2`}>
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPaused ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isPaused ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="text-slate-300 font-semibold uppercase tracking-wider text-[10px] font-mono">
              {isPaused ? 'Paused' : 'Live'}
            </span>
          </div>

          <div className="h-3 w-[1px] bg-slate-800" />

          <div className="text-[10px] text-slate-400 font-sans">
            Last Telemetry: <span className="font-mono text-slate-300">{isPaused ? 'Buffering' : lastUpdate}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Pause / Resume Button */}
          <button
            onClick={onTogglePause}
            className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all border shadow-sm ${
              isPaused
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20 active:scale-95'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20 active:scale-95'
            }`}
          >
            {isPaused ? '▶ RESUME' : '❚❚ PAUSE'}
          </button>

          {/* Analytics View Button */}
          <button
            disabled={!isPaused}
            onClick={onToggleAnalytics}
            title={!isPaused ? 'Pause stream to generate analytics snapshot' : undefined}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all border shadow-sm ${
              isPaused
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/20 active:scale-95 cursor-pointer'
                : 'bg-slate-900 text-slate-600 border-slate-850 cursor-not-allowed'
            }`}
          >
            📊 ANALYTICS (S3)
          </button>
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
