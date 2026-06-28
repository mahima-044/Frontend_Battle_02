import React, { useState, useCallback } from 'react';
import { useRpaStoreContext } from '../../core/store-context';
import { Header } from './Header';
import { MetricCards } from './MetricCards';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { Footer } from './Footer';
import { DataGrid } from '../grid/DataGrid';
import { useAnalyticsEngine } from '../../hooks/useAnalyticsEngine';
import { AnalyticsOverlay } from './AnalyticsOverlay';
import { useViewStore } from '../../hooks/useViewStore';
import { useRpaViewContext } from '../../core/view-context';

export const DashboardLayout: React.FC = () => {
  const { store, scheduler, loading, error } = useRpaStoreContext();
  const [isPaused, setIsPaused] = useState(() => scheduler?.getIsPaused() ?? false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const filteredProjects = useViewStore();
  const { filters } = useRpaViewContext();
  const { chartData, isLoading, triggerAnalysis, resetAnalytics } = useAnalyticsEngine();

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

  const handleToggleAnalytics = useCallback(() => {
    if (!scheduler) return;

    if (isAnalyticsOpen) {
      setIsAnalyticsOpen(false);
      resetAnalytics();
    } else {
      const hasActiveFilters =
        filters.industry.length > 0 ||
        filters.country.length > 0 ||
        filters.status.length > 0 ||
        filters.aiEnabled !== 'All' ||
        filters.cloudDeployment !== 'All';

      const snapshot = hasActiveFilters
        ? structuredClone(filteredProjects)
        : scheduler.getSnapshot();

      triggerAnalysis(snapshot);
      setIsAnalyticsOpen(true);
    }
  }, [scheduler, isAnalyticsOpen, filteredProjects, filters, triggerAnalysis, resetAnalytics]);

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
            {error || 'An unexpected parser or configuration error occurred.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 overflow-hidden">
      {/* Header (Presentational controls) */}
      <Header isPaused={isPaused} onTogglePause={togglePause} onToggleAnalytics={handleToggleAnalytics} />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Control Sidebar */}
        <Sidebar isWorkerBusy={isLoading} />

        {/* Right Dashboard Body */}
        <main className="flex-1 p-6 flex flex-col gap-6 overflow-hidden max-w-[1600px] mx-auto w-full">
          {/* Summary metrics row */}
          <MetricCards />

          {/* Table / Grid Container */}
          <DataGrid />

          {/* Diagnostics Status Panel */}
          <StatusBar isPaused={isPaused} totalRecords={store ? store.getRows().length : 0} />
        </main>
      </div>

      {/* Footer */}
      <Footer />

      {/* Analytics Dashboard overlay */}
      <AnalyticsOverlay
        isOpen={isAnalyticsOpen}
        onClose={() => {
          setIsAnalyticsOpen(false);
          resetAnalytics();
        }}
        isLoading={isLoading}
        data={chartData}
      />

    </div>
  );
};
