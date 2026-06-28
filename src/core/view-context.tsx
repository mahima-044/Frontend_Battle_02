'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import { useStore } from '../hooks/useRpaStore';

export interface ViewFilters {
  industry: string[];
  country: string[];
  status: string[];
  aiEnabled: 'All' | 'Yes' | 'No';
  cloudDeployment: 'All' | 'Yes' | 'No';
}

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

export interface RpaViewContextValue {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filters: ViewFilters;
  setFilters: React.Dispatch<React.SetStateAction<ViewFilters>>;
  sortConfig: SortConfig | null;
  setSortConfig: (config: SortConfig | null) => void;
  uniqueIndustries: string[];
  uniqueCountries: string[];
}

const RpaViewContext = createContext<RpaViewContextValue | null>(null);

export function RpaViewProvider({ children }: { children: React.ReactNode }) {
  const rawProjects = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ViewFilters>({
    industry: [],
    country: [],
    status: [],
    aiEnabled: 'All',
    cloudDeployment: 'All',
  });
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

  // Compute unique values from raw data once loaded
  const uniqueIndustries = useMemo(() => {
    const set = new Set<string>();
    rawProjects.forEach((proj) => {
      if (proj.industry) set.add(proj.industry);
    });
    return Array.from(set).sort();
  }, [rawProjects]);

  const uniqueCountries = useMemo(() => {
    const set = new Set<string>();
    rawProjects.forEach((proj) => {
      if (proj.country) set.add(proj.country);
    });
    return Array.from(set).sort();
  }, [rawProjects]);

  const value = useMemo<RpaViewContextValue>(() => ({
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    sortConfig,
    setSortConfig,
    uniqueIndustries,
    uniqueCountries,
  }), [searchQuery, filters, sortConfig, uniqueIndustries, uniqueCountries]);

  return (
    <RpaViewContext.Provider value={value}>
      {children}
    </RpaViewContext.Provider>
  );
}

export function useRpaViewContext(): RpaViewContextValue {
  const context = useContext(RpaViewContext);
  if (!context) {
    throw new Error('useRpaViewContext must be used within an RpaViewProvider.');
  }
  return context;
}
