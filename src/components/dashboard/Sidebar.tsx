'use client';

import React, { useEffect, useState, useRef } from 'react';
import { SearchBar } from './SearchBar';
import { useRpaViewContext } from '../../core/view-context';
import { useRpaStoreContext } from '../../core/store-context';

interface SidebarProps {
  isWorkerBusy: boolean;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({ isWorkerBusy }) => {
  const { filters, setFilters, uniqueIndustries, uniqueCountries } = useRpaViewContext();
  const { scheduler } = useRpaStoreContext();

  const [fps, setFps] = useState(60);
  const [domRows, setDomRows] = useState(0);
  const [queueSize, setQueueSize] = useState(0);
  const [heapSize, setHeapSize] = useState('N/A');

  useEffect(() => {
    let frameId: number;
    let lastTime = performance.now();
    let frameCount = 0;
    let tickerLastTime = performance.now();

    const loop = (now: number) => {
      frameCount++;

      if (now - tickerLastTime >= 500) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
        tickerLastTime = now;

        if (scheduler) {
          setQueueSize(scheduler.getQueueSize());
        }

        const rows = document.querySelectorAll('.group.border-b').length;
        setDomRows(rows);

        const memory = (performance as any).memory;
        if (memory) {
          setHeapSize(`${(memory.usedJSHeapSize / (1024 * 1024)).toFixed(1)} MB`);
        }
      }

      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [scheduler]);

  const fpsColor = fps >= 55 ? 'text-emerald-400' : fps >= 30 ? 'text-amber-400' : 'text-rose-400';
  const queueColor = queueSize > 3000 ? 'text-rose-400 font-bold' : queueSize > 1000 ? 'text-amber-400' : 'text-slate-300';

  const handleIndustryToggle = (industry: string) => {
    setFilters((prev) => {
      const alreadySelected = prev.industry.includes(industry);
      return {
        ...prev,
        industry: alreadySelected
          ? prev.industry.filter((x) => x !== industry)
          : [...prev.industry, industry],
      };
    });
  };

  const handleCountryToggle = (country: string) => {
    setFilters((prev) => {
      const alreadySelected = prev.country.includes(country);
      return {
        ...prev,
        country: alreadySelected
          ? prev.country.filter((x) => x !== country)
          : [...prev.country, country],
      };
    });
  };

  const handleStatusToggle = (status: string) => {
    setFilters((prev) => {
      const alreadySelected = prev.status.includes(status);
      return {
        ...prev,
        status: alreadySelected
          ? prev.status.filter((x) => x !== status)
          : [...prev.status, status],
      };
    });
  };

  const resetFilters = () => {
    setFilters({
      industry: [],
      country: [],
      status: [],
      aiEnabled: 'All',
      cloudDeployment: 'All',
    });
  };

  const hasActiveFilters = 
    filters.industry.length > 0 ||
    filters.country.length > 0 ||
    filters.status.length > 0 ||
    filters.aiEnabled !== 'All' ||
    filters.cloudDeployment !== 'All';

  return (
    <aside className="w-full lg:w-64 bg-slate-900/40 border-r border-slate-800 p-5 flex flex-col gap-6 select-none overflow-y-auto scrollbar-thin">
      {/* Search Bar */}
      <div className="space-y-2">
        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
          Search Database
        </label>
        <SearchBar />
      </div>

      <div className="h-[1px] bg-slate-800/60" />

      {/* Filters Title & Reset */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
            Filters
          </label>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-[9px] text-cyan-400 hover:text-cyan-300 font-mono tracking-wide cursor-pointer focus:outline-none"
            >
              RESET ALL
            </button>
          )}
        </div>

        {/* Industry Checkboxes */}
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-300 font-medium font-sans">Industry</span>
          <div className="flex flex-col gap-1.5 text-[11px] text-slate-400 max-h-[120px] overflow-y-auto pr-1 scrollbar-thin">
            {uniqueIndustries.map((ind) => (
              <label key={ind} className="flex items-center gap-2 cursor-pointer hover:text-slate-300 transition-colors">
                <input
                  type="checkbox"
                  checked={filters.industry.includes(ind)}
                  onChange={() => handleIndustryToggle(ind)}
                  className="rounded border-slate-850 text-cyan-500 bg-slate-950/40 focus:ring-cyan-500/20 focus:ring-offset-slate-900"
                />
                {ind}
              </label>
            ))}
          </div>
        </div>

        {/* Country Checkboxes */}
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-300 font-medium font-sans">Country</span>
          <div className="flex flex-col gap-1.5 text-[11px] text-slate-400 max-h-[120px] overflow-y-auto pr-1 scrollbar-thin">
            {uniqueCountries.map((cnt) => (
              <label key={cnt} className="flex items-center gap-2 cursor-pointer hover:text-slate-300 transition-colors">
                <input
                  type="checkbox"
                  checked={filters.country.includes(cnt)}
                  onChange={() => handleCountryToggle(cnt)}
                  className="rounded border-slate-850 text-cyan-500 bg-slate-950/40 focus:ring-cyan-500/20 focus:ring-offset-slate-900"
                />
                {cnt}
              </label>
            ))}
          </div>
        </div>

        {/* Status Checkboxes */}
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-300 font-medium font-sans">Project Status</span>
          <div className="flex flex-col gap-1.5 text-[11px] text-slate-400">
            {['Active', 'Completed', 'Planned'].map((status) => (
              <label key={status} className="flex items-center gap-2 cursor-pointer hover:text-slate-300 transition-colors">
                <input
                  type="checkbox"
                  checked={filters.status.includes(status)}
                  onChange={() => handleStatusToggle(status)}
                  className="rounded border-slate-850 text-cyan-500 bg-slate-950/40 focus:ring-cyan-500/20 focus:ring-offset-slate-900"
                />
                {status}
              </label>
            ))}
          </div>
        </div>

        {/* AI Enabled Toggle */}
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-300 font-medium font-sans">AI Support</span>
          <select
            value={filters.aiEnabled}
            onChange={(e) => setFilters(prev => ({ ...prev, aiEnabled: e.target.value as any }))}
            className="w-full bg-slate-950/50 border border-slate-800/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
          >
            <option value="All">All Projects</option>
            <option value="Yes">AI Enabled</option>
            <option value="No">Standard Workflow</option>
          </select>
        </div>

        {/* Cloud Deployment Toggle */}
        <div className="space-y-1.5">
          <span className="text-[10px] text-slate-300 font-medium font-sans">Infrastructure</span>
          <select
            value={filters.cloudDeployment}
            onChange={(e) => setFilters(prev => ({ ...prev, cloudDeployment: e.target.value as any }))}
            className="w-full bg-slate-950/50 border border-slate-800/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
          >
            <option value="All">All Infrastructures</option>
            <option value="Yes">Cloud Hosted</option>
            <option value="No">On-Premises</option>
          </select>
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
      <div className="mt-auto bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 space-y-2 select-none">
        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
          System Info
        </span>
        <div className="space-y-1 text-[10px] text-slate-500 font-mono">
          <div className="flex justify-between">
            <span>Engine:</span>
            <span className="text-slate-300">RPA telemetry v1</span>
          </div>
          <div className="flex justify-between">
            <span>SYS FPS:</span>
            <span className={`font-bold ${fpsColor}`}>{fps} Hz</span>
          </div>
          <div className="flex justify-between">
            <span>DOM Rows:</span>
            <span className="text-slate-300 font-bold">{domRows}</span>
          </div>
          <div className="flex justify-between">
            <span>Queue:</span>
            <span className={queueColor}>{queueSize.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Worker:</span>
            <span className={isWorkerBusy ? 'text-cyan-400 animate-pulse font-bold' : 'text-slate-400'}>
              {isWorkerBusy ? 'BUSY' : 'IDLE'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Heap Alloc:</span>
            <span className="text-slate-300 font-bold">{heapSize}</span>
          </div>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';
