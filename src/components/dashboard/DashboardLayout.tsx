import React, { useState, useCallback } from 'react';
import { useRpaStoreContext } from '../../core/store-context';
import { Header } from './Header';
import { MetricCards } from './MetricCards';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { Footer } from './Footer';

export const DashboardLayout: React.FC = () => {
  const { store, scheduler, loading, error } = useRpaStoreContext();
  const [isPaused, setIsPaused] = useState(() => scheduler?.getIsPaused() ?? false);

  const togglePause = useCallback(() => {
    if (!scheduler) return;
    if (scheduler.getIsPaused()) {
      scheduler.resume();
      setIsPaused(false);
    } else {
      scheduler.pause();
      setIsPaused(true);
    }
  }, [scheduler]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-cyan-400 font-mono">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400 mx-auto"></div>
          <div>Initializing core data pipeline & parsing baseline CSV...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-rose-400 font-mono p-6">
        <div className="text-center max-w-md bg-slate-900 border border-rose-950 rounded-xl p-8 space-y-4 shadow-2xl">
          <span className="text-4xl">⚠️</span>
          <h2 className="text-lg font-bold">Failed to Initialize Telemetry Stream</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {error.message || 'An unexpected parser or configuration error occurred.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30">
      {/* Header (Presentational controls) */}
      <Header isPaused={isPaused} onTogglePause={togglePause} />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Control Sidebar */}
        <Sidebar />

        {/* Right Dashboard Body */}
        <main className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {/* Summary metrics row */}
          <MetricCards />

          {/* Table / Grid Container Placeholder */}
          <div className="flex-1 min-h-[400px] bg-slate-900/40 border border-slate-800 rounded-xl flex flex-col items-center justify-center p-8 text-center shadow-lg shadow-slate-950/20">
            <div className="w-16 h-16 rounded-full bg-slate-950/60 border border-slate-800 flex items-center justify-center mb-4">
              <span className="text-cyan-400 font-mono text-xl animate-pulse font-bold">2B</span>
            </div>
            <h3 className="text-slate-200 font-mono text-sm uppercase tracking-wider font-semibold">
              Data Virtualization Grid
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mt-2 leading-relaxed">
              Virtualized Data Grid will be implemented in Sprint 2B. This container will dynamically present 50,000 projects with scrolling, sorting, and inline updates.
            </p>
          </div>

          {/* Diagnostics Status Panel */}
          <StatusBar isPaused={isPaused} totalRecords={store ? store.getRows().length : 0} />
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};
