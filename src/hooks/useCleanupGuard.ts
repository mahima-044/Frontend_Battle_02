'use client';

import { useEffect, useRef, useCallback } from 'react';

/**
 * Universal cleanup guard hook.
 * Exposes a registry to track cleanups (e.g. Chart.js instances, background timers, Web Workers)
 * and guarantees they execute upon component unmount, preventing memory leak cycles.
 */
export function useCleanupGuard() {
  const cleanupsRef = useRef<Set<() => void>>(new Set());

  const register = useCallback((cleanupFn: () => void) => {
    cleanupsRef.current.add(cleanupFn);
    return () => {
      cleanupFn();
      cleanupsRef.current.delete(cleanupFn);
    };
  }, []);

  useEffect(() => {
    return () => {
      cleanupsRef.current.forEach((cleanup) => {
        try {
          cleanup();
        } catch (err) {
          console.error('🧹 [CleanupGuard] Error running cleanup callback:', err);
        }
      });
      cleanupsRef.current.clear();
    };
  }, []);

  return { register };
}
