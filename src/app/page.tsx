'use client';

import React, { useState } from 'react';
import { RpaStoreProvider, useRpaStoreContext } from '../core/store-context';
import { useMetric, useRow, useStore, useLatestUpdatedUid } from '../hooks/useRpaStore';

/**
 * RpaDeveloperConsole renders a terminal-like interface showing telemetry updates,
 * aggregates computed via delta math, and individual row updates.
 * This component acts as the developer validation tool for the core RPA data engine.
 *
 * @returns The developer console JSX layout.
 */
function RpaDeveloperConsole() {
  const { scheduler, loading, error } = useRpaStoreContext();
  const metrics = useMetric();
  const projects = useStore();
  const latestUid = useLatestUpdatedUid() || 'uid-row-1';
  
  // Subscribe to updates for the latest mutated row index to prove row-level pub/sub works
  const sampleRow = useRow(latestUid);
  const [isPaused, setIsPaused] = useState(false);

  /**
   * Toggles the telemetry StreamScheduler between running and paused states.
   */
  const togglePause = () => {
    if (isPaused) {
      scheduler.resume();
      setIsPaused(false);
    } else {
      scheduler.pause();
      setIsPaused(true);
    }
  };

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
      <div className="flex h-screen items-center justify-center bg-slate-950 text-rose-500 font-mono p-4">
        <div className="max-w-md border border-rose-500/30 bg-rose-950/20 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-2">Engine Boot Failure</h2>
          <p className="text-sm opacity-90">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 font-mono p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-cyan-400">Enterprise RPA Core Engine Diagnostic Console</h1>
          <p className="text-xs text-slate-400 mt-1">Sprint 1 Core Telemetry Engine Validation Platform</p>
        </header>

        {/* Scheduler controls */}
        <section className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-400">Telemetry Stream Scheduler:</span>
            <button
              onClick={togglePause}
              className={`px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                isPaused
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              {isPaused ? '▶ RESUME STREAM' : '⏸ PAUSE STREAM'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950/50 p-3 border border-slate-800/50 rounded">
              <span className="text-slate-400">Total In-Memory Rows:</span>
              <span className="text-cyan-400 font-bold ml-2">{projects.length.toLocaleString()}</span>
            </div>
            <div className="bg-slate-950/50 p-3 border border-slate-800/50 rounded">
              <span className="text-slate-400">Stream Status:</span>
              <span className={`font-bold ml-2 ${isPaused ? 'text-amber-500' : 'text-emerald-400'}`}>
                {isPaused ? 'PAUSED (BUFFERING)' : 'ACTIVE (FLUSHING TO STORE)'}
              </span>
            </div>
          </div>
        </section>

        {/* Aggregate metrics */}
        <section className="space-y-3">
          <h2 className="text-sm text-cyan-400 uppercase tracking-wider font-bold">Incremental Aggregations (O(1) Delta Engine)</h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 font-semibold">Total Savings</div>
              <div className="text-lg font-bold text-slate-100 mt-1">
                ${metrics.totalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 font-semibold">Average ROI</div>
              <div className="text-lg font-bold text-slate-100 mt-1">
                {metrics.averageRoi.toFixed(2)}%
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 font-semibold">Active Projects</div>
              <div className="text-lg font-bold text-slate-100 mt-1">
                {metrics.activeProjects.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-4">
              <div className="text-xs text-slate-400 font-semibold">Robot Count</div>
              <div className="text-lg font-bold text-slate-100 mt-1">
                {metrics.robotCount.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-900 border border-cyan-500/30 rounded p-4 shadow-[0_0_10px_rgba(6,182,212,0.05)]">
              <div className="text-xs text-cyan-400 font-semibold">Total Revenue</div>
              <div className="text-lg font-bold text-emerald-400 mt-1">
                ${metrics.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="bg-slate-900 border border-cyan-500/30 rounded p-4 shadow-[0_0_10px_rgba(6,182,212,0.05)]">
              <div className="text-xs text-cyan-400 font-semibold">Total Customers</div>
              <div className="text-lg font-bold text-emerald-400 mt-1">
                {metrics.totalCustomers.toLocaleString()}
              </div>
            </div>
          </div>
        </section>

        {/* Row updates */}
        <section className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-3">
          <h2 className="text-sm text-cyan-400 uppercase tracking-wider font-bold">
            Row-Level Telemetry Node (useRow(&apos;{latestUid}&apos;))
          </h2>
          {sampleRow ? (
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                  <div className="text-slate-500">ID / Name</div>
                  <div className="font-semibold text-slate-300 mt-0.5 truncate" title={sampleRow.project_name}>
                    {sampleRow.project_id} / {sampleRow.project_name}
                  </div>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                  <div className="text-slate-500">Industry</div>
                  <div className="font-semibold text-slate-300 mt-0.5">{sampleRow.industry}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                  <div className="text-slate-500">Country</div>
                  <div className="font-semibold text-slate-300 mt-0.5">{sampleRow.country}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                  <div className="text-slate-500">Hours Saved</div>
                  <div className="font-semibold text-slate-300 mt-0.5">{sampleRow.employee_hours_saved.toLocaleString()}</div>
                </div>
              </div>
              
              <div className="border-t border-slate-800/85 pt-2 mt-2">
                <div className="text-[10px] text-amber-400 mb-1 uppercase tracking-wider font-bold">Live Mutated Telemetry Fields</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <div className="bg-slate-950 p-2 rounded border border-cyan-500/20">
                    <div className="text-slate-500">Annual Revenue</div>
                    <div className="font-semibold text-emerald-400 mt-0.5">${sampleRow.annual_revenue_usd.toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-950 p-2 rounded border border-cyan-500/20">
                    <div className="text-slate-500">Employee Count</div>
                    <div className="font-semibold text-emerald-400 mt-0.5">{sampleRow.employee_count.toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-950 p-2 rounded border border-cyan-500/20">
                    <div className="text-slate-500">Customer Count</div>
                    <div className="font-semibold text-emerald-400 mt-0.5">{sampleRow.customer_count.toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-950 p-2 rounded border border-cyan-500/20">
                    <div className="text-slate-500">Market Share</div>
                    <div className="font-semibold text-emerald-400 mt-0.5">{sampleRow.market_share_percent.toFixed(4)}%</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-rose-400">Awaiting row telemetry stream data...</p>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * Home entry component wrapping the developer console inside the state lifecycle context.
 *
 * @returns The main Home page node.
 */
export default function Home() {
  return (
    <RpaStoreProvider>
      <RpaDeveloperConsole />
    </RpaStoreProvider>
  );
}
