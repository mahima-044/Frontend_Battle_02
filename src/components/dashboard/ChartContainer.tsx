'use client';

import React, { useEffect, useRef } from 'react';
import { Chart, registerables, ChartType } from 'chart.js';

// Register all components/renderers in Chart.js
Chart.register(...registerables);

interface ChartContainerProps {
  type: ChartType;
  data: {
    labels: string[];
    datasets: Array<{
      label?: string;
      data: number[];
      backgroundColor: string | string[];
      borderColor?: string | string[];
      borderWidth?: number;
      borderRadius?: number;
    }>;
  };
  options?: any;
}

/**
 * High-performance React wrapper for Chart.js canvases.
 * Manages the instance lifecycle (destroying old charts on updates) to prevent memory leaks,
 * and configures responsive aspect ratios.
 */
export const ChartContainer: React.FC<ChartContainerProps> = ({ type, data, options }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const prevTypeRef = useRef<ChartType | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const finalOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: false, // disable all CPU-heavy animation frames
      parsing: false,   // bypass internal parsing checks for speed
      ...options,
    };

    if (chartRef.current && prevTypeRef.current === type) {
      // Instance reuse: update values directly and trigger frame update
      chartRef.current.data = data;
      chartRef.current.options = finalOptions;
      chartRef.current.update('none');
    } else {
      // Recreate only if chart type changes or instance is not loaded
      if (chartRef.current) {
        chartRef.current.destroy();
      }
      chartRef.current = new Chart(canvas, {
        type,
        data,
        options: finalOptions,
      });
      prevTypeRef.current = type;
    }
  }, [type, data, options]);

  // Handle absolute destruction only upon unmount
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[220px]">
      <canvas ref={canvasRef} />
    </div>
  );
};
