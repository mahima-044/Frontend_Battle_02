import React from 'react';
import { useRow } from '../../hooks/useRpaStore';
import { TelemetryCell } from './TelemetryCell';

interface ProjectRowProps {
  uid: string;
  index: number;
}

const formatCurrency = (val: any) => {
  let num = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(num)) num = 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
};

const formatNumber = (val: any) => {
  let num = typeof val === 'number' ? val : parseInt(String(val), 10);
  if (isNaN(num)) num = 0;
  return new Intl.NumberFormat('en-US').format(num);
};

const formatPercent = (val: any) => {
  let num = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(num)) num = 0;
  return `${num.toFixed(2)}%`;
};

const renderStatus = (status: string) => {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Active
      </span>
    );
  } else if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
        Completed
      </span>
    );
  } else {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Planned
      </span>
    );
  }
};

/**
 * Highly optimized, row-level virtual table row.
 * Subscribes directly to updates for its specific uid via useRow(uid).
 * Does not re-render unless its own property values change.
 */
export const ProjectRow: React.FC<ProjectRowProps> = React.memo(({ uid, index }) => {
  const project = useRow(uid);

  if (!project) return null;

  const isEven = index % 2 === 0;
  const rowBgClass = isEven ? 'bg-[#0f172a]/60' : 'bg-[#090d16]/40';
  const stickyColBgClass = isEven ? 'bg-[#0f172a]' : 'bg-[#090d16]';

  return (
    <div
      className={`group grid grid-cols-[minmax(180px,2fr)_minmax(100px,1.2fr)_minmax(120px,1.2fr)_minmax(100px,1fr)_minmax(130px,1.3fr)_minmax(90px,1fr)_minmax(90px,1fr)_minmax(100px,1fr)_minmax(110px,1fr)] gap-4 border-b border-slate-800/40 items-center text-left hover:bg-[#1a2336]/60 transition-colors duration-150 ${rowBgClass}`}
      style={{ height: '48px' }}
    >
      <div
        className={`sticky left-0 z-10 px-6 py-2 border-r border-slate-800 font-sans text-xs text-slate-200 font-semibold ${stickyColBgClass} group-hover:bg-[#1a2336] transition-colors duration-150`}
        style={{ height: '48px', display: 'flex', alignItems: 'center', minWidth: 0 }}
      >
        <span className="truncate block w-full">{project.project_name}</span>
      </div>

      <div className="truncate font-mono text-[11px] text-slate-400 pl-2">
        {project.company_id}
      </div>
      
      <div className="truncate text-xs text-slate-300">
        {project.industry}
      </div>
      
      <div className="truncate text-xs text-slate-400">
        {project.country}
      </div>

      {/* Telemetry Cells with visual change flashing */}
      <div className="flex justify-end">
        <TelemetryCell
          label="revenue"
          value={project.annual_revenue_usd}
          formatter={formatCurrency}
        />
      </div>

      <div className="flex justify-end">
        <TelemetryCell
          label="employees"
          value={project.employee_count}
          formatter={formatNumber}
        />
      </div>

      <div className="flex justify-end">
        <TelemetryCell
          label="customers"
          value={project.customer_count}
          formatter={formatNumber}
        />
      </div>

      <div className="flex justify-end">
        <TelemetryCell
          label="market_share"
          value={project.market_share_percent}
          formatter={formatPercent}
        />
      </div>

      <div className="flex justify-center">
        {renderStatus(project.project_status)}
      </div>
    </div>
  );
});

ProjectRow.displayName = 'ProjectRow';
