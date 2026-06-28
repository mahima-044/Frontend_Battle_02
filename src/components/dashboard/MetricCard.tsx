import React, { useEffect, useRef, useState } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  colorType?: 'cyan' | 'emerald' | 'amber' | 'rose';
}

export const MetricCard: React.FC<MetricCardProps> = React.memo(({
  title,
  value,
  subtext,
  trend,
  colorType = 'cyan',
}) => {
  const prevValueRef = useRef<string | number>(value);
  const [flashClass, setFlashClass] = useState('');

  useEffect(() => {
    if (value !== prevValueRef.current) {
      const flash = colorType === 'emerald' ? 'animate-kpi-flash-emerald' : 'animate-kpi-flash-cyan';
      setFlashClass(flash);
      prevValueRef.current = value;
    }
  }, [value, colorType]);

  const colorClasses = {
    cyan: 'border-cyan-500/20 text-cyan-400',
    emerald: 'border-emerald-500/20 text-emerald-400',
    amber: 'border-amber-500/20 text-amber-400',
    rose: 'border-rose-500/20 text-rose-400',
  };

  return (
    <div
      className={`relative overflow-hidden bg-slate-900/60 border border-slate-800 rounded-xl p-5 hover:border-slate-700/80 hover:bg-slate-900/80 transition-all duration-300 shadow-lg shadow-slate-950/20 group ${flashClass}`}
      onAnimationEnd={() => setFlashClass('')}
    >
      <div className="flex justify-between items-start">
        <span className="text-xs text-slate-400 font-medium tracking-wide uppercase font-sans">{title}</span>
        {trend && (
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold font-mono ${
            trend === 'up' ? 'bg-emerald-500/10 text-emerald-400' :
            trend === 'down' ? 'bg-rose-500/10 text-rose-400' :
            'bg-slate-800 text-slate-400'
          }`}>
            {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '■'}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`text-2xl font-bold tracking-tight font-mono transition-colors duration-500 ${colorClasses[colorType]}`}>
          {value}
        </span>
      </div>
      {subtext && (
        <div className="mt-1 text-[11px] text-slate-500 font-sans truncate">
          {subtext}
        </div>
      )}
    </div>
  );
});

MetricCard.displayName = 'MetricCard';
