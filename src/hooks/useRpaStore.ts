import { useSyncExternalStore } from 'react';
import { useRpaStoreContext } from '../core/store-context';
import { Project, DashboardMetrics } from '../core/types';

// Cache fallback values globally to prevent infinite loop errors during server rendering / hydration.
const DEFAULT_METRICS: DashboardMetrics = {
  totalSavings: 0,
  averageRoi: 0,
  activeProjects: 0,
  robotCount: 0,
  totalRoiSum: 0,
  totalProjectCount: 0,
  totalRevenue: 0,
  totalCustomers: 0,
};

const EMPTY_ARRAY: Project[] = [];

/**
 * Subscribes to updates for a single project row by its UID.
 * The component will only re-render if properties of this specific project mutate.
 *
 * @param uid - The unique identifier of the target project.
 * @returns The latest state of the project, or undefined if the row is missing.
 */
export function useRow(uid: string): Project | undefined {
  const { store } = useRpaStoreContext();

  return useSyncExternalStore(
    (onStoreChange) => store.subscribeToRow(uid, onStoreChange),
    () => store.getRow(uid),
    () => undefined
  );
}

/**
 * Subscribes to updates for global aggregate telemetry telemetry metrics.
 * The component will re-render only when system-wide aggregates are computed.
 *
 * @returns The computed DashboardMetrics containing savings, active counts, average ROI, and robot counts.
 */
export function useMetric(): DashboardMetrics {
  const { store } = useRpaStoreContext();

  return useSyncExternalStore(
    (onStoreChange) => store.subscribeToMetrics(onStoreChange),
    () => store.getMetrics(),
    () => DEFAULT_METRICS
  );
}

/**
 * Subscribes to general state changes of the master dataset.
 * Re-renders only when structural list modifications occur in the store.
 *
 * @returns The master array of Project records.
 */
export function useStore(): Project[] {
  const { store } = useRpaStoreContext();

  return useSyncExternalStore(
    (onStoreChange) => store.subscribeToStore(onStoreChange),
    () => store.getRows(),
    () => EMPTY_ARRAY
  );
}

/**
 * Subscribes to the UID of the project row most recently mutated by the telemetry firehose.
 *
 * @returns The latest updated project UID string.
 */
export function useLatestUpdatedUid(): string {
  const { store } = useRpaStoreContext();

  return useSyncExternalStore(
    (onStoreChange) => store.subscribeToStore(onStoreChange),
    () => store.getLatestUpdatedUid(),
    () => ''
  );
}
