import React, { useEffect, useRef, useState } from 'react';

interface TelemetryCellProps {
  label: string;
  value: number | string;
  formatter?: (val: any) => string;
}

/**
 * High-performance telemetry value cell.
 * Tracks value mutations and triggers flash animations (green on increase, red on decrease)
 * utilizing CSS background-color and border-color transitions to guarantee zero layout shifts.
 */
export const TelemetryCell: React.FC<TelemetryCellProps> = React.memo(({
  label,
  value,
  formatter,
}) => {
  const prevValueRef = useRef<number | string>(value);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const prev = prevValueRef.current;
    if (prev !== value) {
      const numVal = typeof value === 'number' ? value : parseFloat(String(value));
      const numPrev = typeof prev === 'number' ? prev : parseFloat(String(prev));

      if (!isNaN(numVal) && !isNaN(numPrev)) {
        if (numVal > numPrev) {
          setFlash('up');
        } else if (numVal < numPrev) {
          setFlash('down');
        }
      }

      prevValueRef.current = value;

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Automatically clear flash animation after 250ms
      timerRef.current = setTimeout(() => {
        setFlash(null);
        timerRef.current = null;
      }, 250);
    }
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const formattedValue = formatter ? formatter(value) : String(value);

  // Styling transitions matching Sprint 2B strict constraints
  let flashStyle = 'bg-transparent border-transparent text-slate-300 transition-[background-color,border-color] duration-500 ease-out';
  if (flash === 'up') {
    flashStyle = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 transition-none';
  } else if (flash === 'down') {
    flashStyle = 'bg-rose-500/20 border-rose-500/40 text-rose-400 transition-none';
  }

  return (
    <div className="flex justify-end w-full" data-label={label}>
      <span
        className={`inline-block px-2.5 py-1 rounded border font-mono text-xs text-right ${flashStyle}`}
      >
        {formattedValue}
      </span>
    </div>
  );
});

TelemetryCell.displayName = 'TelemetryCell';
