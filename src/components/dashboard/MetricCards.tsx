import React from 'react';
import { useMetric } from '../../hooks/useRpaStore';
import { MetricCard } from './MetricCard';

export const MetricCards: React.FC = React.memo(() => {
  const metrics = useMetric();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <MetricCard
        title="Total Projects"
        value={metrics.totalProjectCount.toLocaleString()}
        subtext="CSV records compiled"
        colorType="cyan"
      />
      <MetricCard
        title="Active Projects"
        value={metrics.activeProjects.toLocaleString()}
        subtext="Ongoing automations"
        colorType="amber"
        trend={metrics.activeProjects > 0 ? 'up' : 'neutral'}
      />
      <MetricCard
        title="Robot Count"
        value={metrics.robotCount.toLocaleString()}
        subtext="Digital workers deployed"
        colorType="emerald"
        trend={metrics.robotCount > 0 ? 'up' : 'neutral'}
      />
      <MetricCard
        title="Average ROI"
        value={`${metrics.averageRoi.toFixed(2)}%`}
        subtext="Performance ratio"
        colorType="cyan"
      />
      <MetricCard
        title="Total Savings"
        value={`$${metrics.totalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        subtext="Annual aggregate return"
        colorType="emerald"
        trend={metrics.totalSavings > 0 ? 'up' : 'neutral'}
      />
    </div>
  );
});

MetricCards.displayName = 'MetricCards';
