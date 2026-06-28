'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Project } from '../core/types';

export interface AnalyticsData {
  revenueByIndustry: { labels: string[]; values: number[] };
  roiBuckets: { labels: string[]; values: number[] };
  countryDistribution: { labels: string[]; values: number[] };
  statusBreakdown: { labels: string[]; values: number[] };
}

import { useCleanupGuard } from './useCleanupGuard';

/**
 * Hook that controls the background execution engine of our analytics worker.
 * Instantiates the web worker dynamically, debounces execution commands, handles stale job cancellations,
 * and maintains worker-generated aggregates.
 */
export function useAnalyticsEngine() {
  const [chartData, setChartData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const jobIdRef = useRef<number>(0);
  
  const { register } = useCleanupGuard();

  const cleanupWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  const runAnalysis = useCallback((projectsSnapshot: Project[]) => {
    setIsLoading(true);
    cleanupWorker();

    const jobId = ++jobIdRef.current;

    try {
      // Spawn standard Next.js-compiled TypeScript Web Worker
      const worker = new Worker(
        new URL('./analytics.worker.ts', import.meta.url)
      );
      workerRef.current = worker;

      const unregister = register(() => {
        worker.terminate();
      });

      worker.onmessage = (e: MessageEvent<{ jobId: number; payload: AnalyticsData }>) => {
        if (e.data.jobId !== jobIdRef.current) {
          return; // Ignore stale job result
        }
        setChartData(e.data.payload);
        setIsLoading(false);
        cleanupWorker();
        unregister();
      };

      worker.onerror = (err) => {
        if (jobId === jobIdRef.current) {
          console.error('📊 [AnalyticsEngine] Web Worker execution error:', err);
          setIsLoading(false);
        }
        cleanupWorker();
        unregister();
      };

      // structuredClone transfer
      worker.postMessage({ jobId, projects: projectsSnapshot });
    } catch (error) {
      console.error('📊 [AnalyticsEngine] Web Worker failed to instantiate:', error);
      setIsLoading(false);
    }
  }, [cleanupWorker]);

  const triggerAnalysis = useCallback((projectsSnapshot: Project[]) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // 150ms debounce before starting worker compilation/run
    debounceTimeoutRef.current = setTimeout(() => {
      runAnalysis(projectsSnapshot);
    }, 150);
  }, [runAnalysis]);

  useEffect(() => {
    return () => {
      cleanupWorker();
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [cleanupWorker]);

  return {
    chartData,
    isLoading,
    triggerAnalysis,
    resetAnalytics: useCallback(() => setChartData(null), []),
  };
}
