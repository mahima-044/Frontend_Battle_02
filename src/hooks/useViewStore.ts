import { useMemo } from 'react';
import { useStore } from './useRpaStore';
import { useRpaViewContext } from '../core/view-context';
import { Project } from '../core/types';

/**
 * FAANG-optimized view layer for 50K+ telemetry rows.
 * Handles search, filters, sorting in a single memoized pipeline.
 */
export function useViewStore(): Project[] {
  const projects = useStore();

  const {
    searchQuery,
    filters,
    sortConfig,
  } = useRpaViewContext();

  // Normalize search once (VERY IMPORTANT for performance)
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return useMemo(() => {
    const len = projects.length;

    // FAST PATH: no filters active → return original reference
    const noFilters =
      !normalizedQuery &&
      (!filters?.industry?.length) &&
      (!filters?.country?.length) &&
      (!filters?.status?.length) &&
      (filters?.aiEnabled === 'All' || !filters?.aiEnabled) &&
      (filters?.cloudDeployment === 'All' || !filters?.cloudDeployment);

    if (noFilters) return projects;

    // ============================
    // 1. SINGLE PASS FILTER LOOP
    // ============================
    const filtered: Project[] = [];

    for (let i = 0; i < len; i++) {
      const p = projects[i];

      // ---------- SEARCH ----------
      if (normalizedQuery) {
        if (!p.searchToken.includes(normalizedQuery)) continue;
      }

      // ---------- INDUSTRY ----------
      if (
        filters?.industry?.length &&
        !filters.industry.includes(p.industry)
      ) continue;

      // ---------- COUNTRY ----------
      if (
        filters?.country?.length &&
        !filters.country.includes(p.country)
      ) continue;

      // ---------- STATUS ----------
      if (
        filters?.status?.length &&
        !filters.status.includes(p.project_status)
      ) continue;

      // ---------- AI FILTER ----------
      if (
        filters?.aiEnabled &&
        filters.aiEnabled !== 'All' &&
        p.ai_enabled !== filters.aiEnabled
      ) continue;

      // ---------- CLOUD FILTER ----------
      if (
        filters?.cloudDeployment &&
        filters.cloudDeployment !== 'All' &&
        p.cloud_deployment !== filters.cloudDeployment
      ) continue;

      filtered.push(p);
    }

    // ============================
    // 2. SORTING (ONLY IF NEEDED)
    // ============================
    if (!sortConfig) return filtered;

    const { key, direction } = sortConfig;
    const dir = direction === 'asc' ? 1 : -1;

    // FAST numeric/string comparator
    filtered.sort((a: any, b: any) => {
      const valA = a[key];
      const valB = b[key];

      // number fast path
      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * dir;
      }

      // string fast path (avoid localeCompare = slow)
      if (typeof valA === 'string') {
        return (valA < valB ? -1 : 1) * dir;
      }

      return 0;
    });

    return filtered;
  }, [
    projects,
    normalizedQuery,
    filters,
    sortConfig,
  ]);
}