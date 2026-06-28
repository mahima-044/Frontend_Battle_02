'use client';

import React from 'react';
import { useRpaViewContext } from '../../core/view-context';

/**
 * Sticky grid header component.
 * Memoized using React.memo to ensure it never re-renders during vertical virtualization scrolling.
 * Employs CSS Grid alignment matching the row layout, and enables interactive column sorting.
 */
export const GridHeader: React.FC = React.memo(() => {
  const { sortConfig, setSortConfig } = useRpaViewContext();

  const handleSort = (key: string) => {
    if (sortConfig?.key === key) {
      if (sortConfig.direction === 'asc') {
        setSortConfig({ key, direction: 'desc' });
      } else {
        setSortConfig(null);
      }
    } else {
      setSortConfig({ key, direction: 'asc' });
    }
  };

  const renderSortIndicator = (key: string) => {
    if (sortConfig?.key !== key) return null;
    return (
      <span className="ml-1 text-cyan-400 font-mono text-[9px]">
        {sortConfig.direction === 'asc' ? '▲' : '▼'}
      </span>
    );
  };

  return (
    <div
      className="sticky top-0 z-20 bg-slate-900 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider grid grid-cols-[minmax(180px,2fr)_minmax(100px,1.2fr)_minmax(120px,1.2fr)_minmax(100px,1fr)_minmax(130px,1.3fr)_minmax(90px,1fr)_minmax(90px,1fr)_minmax(100px,1fr)_minmax(110px,1fr)] gap-4 py-3 select-none items-center shadow-lg shadow-slate-950/40"
      style={{ height: '44px' }}
    >
      {/* Sticky first Project column */}
      <div
        onClick={() => handleSort('project_name')}
        className="sticky left-0 z-30 bg-slate-900 px-6 py-3 border-r border-slate-800 text-left cursor-pointer hover:text-cyan-400 flex items-center transition-colors h-full"
      >
        <span>Project</span>
        {renderSortIndicator('project_name')}
      </div>

      <div
        onClick={() => handleSort('company_id')}
        className="text-left pl-2 cursor-pointer hover:text-cyan-400 flex items-center transition-colors"
      >
        <span>Company</span>
        {renderSortIndicator('company_id')}
      </div>

      <div
        onClick={() => handleSort('industry')}
        className="text-left cursor-pointer hover:text-cyan-400 flex items-center transition-colors"
      >
        <span>Industry</span>
        {renderSortIndicator('industry')}
      </div>

      <div
        onClick={() => handleSort('country')}
        className="text-left cursor-pointer hover:text-cyan-400 flex items-center transition-colors"
      >
        <span>Country</span>
        {renderSortIndicator('country')}
      </div>

      <div
        onClick={() => handleSort('annual_revenue_usd')}
        className="text-right cursor-pointer hover:text-cyan-400 flex items-center justify-end transition-colors"
      >
        <span>Annual Revenue</span>
        {renderSortIndicator('annual_revenue_usd')}
      </div>

      <div
        onClick={() => handleSort('employee_count')}
        className="text-right cursor-pointer hover:text-cyan-400 flex items-center justify-end transition-colors"
      >
        <span>Employees</span>
        {renderSortIndicator('employee_count')}
      </div>

      <div
        onClick={() => handleSort('customer_count')}
        className="text-right cursor-pointer hover:text-cyan-400 flex items-center justify-end transition-colors"
      >
        <span>Customers</span>
        {renderSortIndicator('customer_count')}
      </div>

      <div
        onClick={() => handleSort('market_share_percent')}
        className="text-right cursor-pointer hover:text-cyan-400 flex items-center justify-end transition-colors"
      >
        <span>Market Share</span>
        {renderSortIndicator('market_share_percent')}
      </div>

      <div
        onClick={() => handleSort('project_status')}
        className="text-center cursor-pointer hover:text-cyan-400 flex items-center justify-center transition-colors"
      >
        <span>Status</span>
        {renderSortIndicator('project_status')}
      </div>
    </div>
  );
});

GridHeader.displayName = 'GridHeader';
