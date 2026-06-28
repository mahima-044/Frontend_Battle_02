'use client';

import React, { useEffect } from 'react';
import { ChartContainer } from './ChartContainer';
import { AnalyticsData } from '../../hooks/useAnalyticsEngine';

interface AnalyticsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  data: AnalyticsData | null;
}

/**
 * Full-screen glassmorphism overlay containing the Chart.js telemetry dashboards.
 * Animates in when active, listens to ESC keyboard events for dismiss, and displays a
 * CPU-isolated analysis snapshot compiled by the Web Worker.
 */
export const AnalyticsOverlay: React.FC<AnalyticsOverlayProps> = ({
  isOpen,
  onClose,
  isLoading,
  data,
}) => {
  // Bind keydown events for ESC close functionality
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Format revenue helper for tooltip readouts
  const formatCurrencyTooltip = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // 1. Revenue by Industry (Bar Chart configuration)
  const revenueChartData = data
    ? {
        labels: data.revenueByIndustry.labels,
        datasets: [
          {
            label: 'Total Revenue',
            data: data.revenueByIndustry.values,
            backgroundColor: 'rgba(6, 182, 212, 0.2)', // Cyan
            borderColor: 'rgba(6, 182, 212, 1)',
            borderWidth: 1.5,
            borderRadius: 4,
          },
        ],
      }
    : null;

  const revenueChartOptions = {
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => ` Revenue: ${formatCurrencyTooltip(context.raw)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: {
          color: '#94a3b8',
          font: { size: 10 },
          callback: (value: any) => `$${(Number(value) / 1e6).toFixed(0)}M`,
        },
      },
    },
  };

  // 2. ROI Distribution (Histogram Bar Chart configuration)
  const roiChartData = data
    ? {
        labels: data.roiBuckets.labels,
        datasets: [
          {
            label: 'Project Count',
            data: data.roiBuckets.values,
            backgroundColor: 'rgba(168, 85, 247, 0.2)', // Purple
            borderColor: 'rgba(168, 85, 247, 1)',
            borderWidth: 1.5,
            borderRadius: 4,
          },
        ],
      }
    : null;

  const roiChartOptions = {
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => ` Count: ${context.raw.toLocaleString()} projects`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
    },
  };

  // 3. Country Distribution (Pie Chart configuration)
  const countryChartData = data
    ? {
        labels: data.countryDistribution.labels,
        datasets: [
          {
            data: data.countryDistribution.values,
            backgroundColor: [
              'rgba(244, 63, 94, 0.25)',  // Rose
              'rgba(59, 130, 246, 0.25)',  // Blue
              'rgba(16, 185, 129, 0.25)',  // Emerald
              'rgba(245, 158, 11, 0.25)',  // Amber
              'rgba(168, 85, 247, 0.25)',  // Purple
              'rgba(6, 182, 212, 0.25)',   // Cyan
              'rgba(236, 72, 153, 0.25)',  // Pink
              'rgba(99, 102, 241, 0.25)',  // Indigo
              'rgba(14, 165, 233, 0.25)',  // Sky
              'rgba(139, 92, 246, 0.25)',  // Violet
            ],
            borderColor: [
              'rgba(244, 63, 94, 0.8)',
              'rgba(59, 130, 246, 0.8)',
              'rgba(16, 185, 129, 0.8)',
              'rgba(245, 158, 11, 0.8)',
              'rgba(168, 85, 247, 0.8)',
              'rgba(6, 182, 212, 0.8)',
              'rgba(236, 72, 153, 0.8)',
              'rgba(99, 102, 241, 0.8)',
              'rgba(14, 165, 233, 0.8)',
              'rgba(139, 92, 246, 0.8)',
            ],
            borderWidth: 1.2,
          },
        ],
      }
    : null;

  const countryChartOptions = {
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#cbd5e1',
          font: { size: 10, family: 'monospace' },
          boxWidth: 10,
        },
      },
    },
  };

  // 4. Status Breakdown (Doughnut Chart configuration)
  const statusChartData = data
    ? {
        labels: data.statusBreakdown.labels,
        datasets: [
          {
            data: data.statusBreakdown.values,
            backgroundColor: [
              'rgba(16, 185, 129, 0.25)',  // Active (Emerald)
              'rgba(59, 130, 246, 0.25)',  // Completed (Blue)
              'rgba(245, 158, 11, 0.25)',  // Planned (Amber)
            ],
            borderColor: [
              'rgba(16, 185, 129, 0.8)',
              'rgba(59, 130, 246, 0.8)',
              'rgba(245, 158, 11, 0.8)',
            ],
            borderWidth: 1.2,
          },
        ],
      }
    : null;

  const statusChartOptions = {
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#cbd5e1',
          font: { size: 10, family: 'monospace' },
          boxWidth: 10,
        },
      },
    },
    cutout: '65%',
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col p-6 overflow-y-auto animate-in fade-in duration-300 select-none">
      {/* Overlay Header Controls */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-100 font-mono tracking-tight uppercase">
              📊 Telemetry Analytics Workspace
            </h2>
            <div className="flex items-center gap-1.5 bg-cyan-950/50 border border-cyan-850 px-2 py-0.5 rounded text-[9px] font-mono text-cyan-400 uppercase tracking-widest animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Stream Paused Snapshot Mode
            </div>
          </div>
          <p className="text-xs text-slate-400 font-sans">
            CPU-isolated dataset profiling executing asynchronously in a Web Worker thread.
          </p>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="cursor-pointer bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 px-4 py-2 rounded-lg text-xs font-semibold font-mono tracking-wider transition-all active:scale-95 shadow-sm"
        >
          ESC Close
        </button>
      </div>

      {/* Main Analysis Body */}
      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-cyan-400 font-mono space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyan-400" />
          <div className="text-xs tracking-wider animate-pulse">
            Offloading data snapshots & generating Chart.js pipelines...
          </div>
        </div>
      ) : data ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
          {/* 1. Revenue by Industry */}
          <div className="bg-slate-900/35 border border-slate-800/80 rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
              Annual Revenue by Industry
            </h3>
            <div className="flex-1 h-[240px]">
              <ChartContainer type="bar" data={revenueChartData!} options={revenueChartOptions} />
            </div>
          </div>

          {/* 2. ROI Distribution */}
          <div className="bg-slate-900/35 border border-slate-800/80 rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
              ROI Distribution (Histogram)
            </h3>
            <div className="flex-1 h-[240px]">
              <ChartContainer type="bar" data={roiChartData!} options={roiChartOptions} />
            </div>
          </div>

          {/* 3. Country Distribution */}
          <div className="bg-slate-900/35 border border-slate-800/80 rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
              Top 10 Countries by Project Count
            </h3>
            <div className="flex-1 h-[240px]">
              <ChartContainer type="pie" data={countryChartData!} options={countryChartOptions} />
            </div>
          </div>

          {/* 4. Status Breakdown */}
          <div className="bg-slate-900/35 border border-slate-800/80 rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
              Project Status Breakdown
            </h3>
            <div className="flex-1 h-[240px]">
              <ChartContainer type="doughnut" data={statusChartData!} options={statusChartOptions} />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 font-sans space-y-2">
          <span>⚠️ No snapshot data initialized.</span>
          <span className="text-xs">Try closing and opening the overlay again.</span>
        </div>
      )}
    </div>
  );
};
