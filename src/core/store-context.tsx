'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { RpaStore } from './store';
import { StreamScheduler } from './scheduler';
import { parseCSV } from '../utils/parser';

/**
 * Context value interface containing store, scheduler, loading state, and optional errors.
 */
export interface RpaStoreContextValue {
  /** The state store instance */
  store: RpaStore;
  /** The scheduling controller instance */
  scheduler: StreamScheduler;
  /** True while the CSV is loading and parsing */
  loading: boolean;
  /** Populated if CSV parsing or fetching fails */
  error: string | null;
}

const RpaStoreContext = createContext<RpaStoreContextValue | null>(null);

/**
 * Provider component that creates and manages the lifecycle of the RpaStore and StreamScheduler.
 * Handles the async fetching and parsing of automation_projects.csv on mount,
 * and releases stream connection and memory on unmount.
 *
 * @param props - React props containing children nodes.
 * @returns The RpaStoreContext provider layout.
 */
export function RpaStoreProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Instantiates the store and scheduler so their references remain stable
  const store = useMemo(() => new RpaStore(), []);
  const scheduler = useMemo(() => new StreamScheduler(store), [store]);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        console.log("📦 [RpaStoreProvider] Fetching CSV dataset...");
        const response = await fetch('/automation_projects.csv');
        if (!response.ok) {
          throw new Error(`HTTP error fetching dataset: ${response.status}`);
        }

        const csvText = await response.text();
        if (!active) return;

        const projects = parseCSV(csvText);
        store.initialize(projects);

        // Start scheduler loop to hook dataStream.js and receive updates
        scheduler.start();
        setLoading(false);
        console.log("✅ [RpaStoreProvider] Initialized store with parsed records.");
      } catch (err) {
        console.error("❌ [RpaStoreProvider] Initialization error:", err);
        if (active) {
          const errMsg = err instanceof Error ? err.message : 'Failed to fetch project database';
          setError(errMsg);
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
      scheduler.destroy();
      store.destroy();
    };
  }, [store, scheduler]);

  const value = useMemo<RpaStoreContextValue>(() => ({
    store,
    scheduler,
    loading,
    error,
  }), [store, scheduler, loading, error]);

  return (
    <RpaStoreContext.Provider value={value}>
      {children}
    </RpaStoreContext.Provider>
  );
}

/**
 * Native hook to consume the RpaStore provider values.
 * Throws an error if used outside of RpaStoreProvider context.
 *
 * @returns The RpaStoreContextValue.
 */
export function useRpaStoreContext(): RpaStoreContextValue {
  const context = useContext(RpaStoreContext);
  if (!context) {
    throw new Error('useRpaStoreContext must be used within an RpaStoreProvider.');
  }
  return context;
}
