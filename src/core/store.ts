import { Project, TelemetryUpdate, DashboardMetrics } from './types';

/**
 * High-performance, pure TypeScript data store for RPA telemetry.
 * Bypasses React state and context to support O(1) mutations, fine-grained updates,
 * and O(N) stream merges using delta calculations for real-time aggregation.
 */
export class RpaStore {
  private masterList: Project[] = [];
  private uidToRowMap = new Map<string, number>();
  private latestUpdatedUid = '';
  
  private metrics: DashboardMetrics = {
    totalSavings: 0,
    averageRoi: 0,
    activeProjects: 0,
    robotCount: 0,
    totalRoiSum: 0,
    totalProjectCount: 0,
    totalRevenue: 0,
    totalCustomers: 0,
  };

  private rowSubscribers = new Map<string, Set<() => void>>();
  private metricsSubscribers = new Set<() => void>();
  private storeSubscribers = new Set<() => void>();

  /**
   * Initializes the store with parsed projects, populates indices, and computes initial aggregates.
   *
   * @param projects - The parsed project database from CSV.
   */
  public initialize(projects: Project[]): void {
    this.masterList = projects;
    this.uidToRowMap.clear();

    let totalSavings = 0;
    let totalRoiSum = 0;
    let activeProjects = 0;
    let robotCount = 0;
    let totalRevenue = 0;
    let totalCustomers = 0;

    projects.forEach((proj, index) => {
      this.uidToRowMap.set(proj.internal_uid, index);
      totalSavings += proj.annual_savings_usd;
      totalRoiSum += proj.roi_percent;
      robotCount += proj.robots_deployed;
      totalRevenue += proj.annual_revenue_usd;
      totalCustomers += proj.customer_count;
      if (proj.project_status === 'Active') {
        activeProjects++;
      }
    });

    const totalProjectCount = projects.length;
    const averageRoi = totalProjectCount > 0 ? totalRoiSum / totalProjectCount : 0;

    this.metrics = {
      totalSavings,
      averageRoi,
      activeProjects,
      robotCount,
      totalRoiSum,
      totalProjectCount,
      totalRevenue,
      totalCustomers,
    };

    // Notify all listeners of initialization
    this.notifyMetrics();
    this.notifyStore();
    this.rowSubscribers.forEach((subs) => {
      subs.forEach((cb) => cb());
    });
  }

  /**
   * Retrieves a single project row by its internal unique identifier.
   *
   * @param uid - The unique identifier of the row.
   * @returns The Project object or undefined if not found.
   */
  public getRow(uid: string): Project | undefined {
    const idx = this.uidToRowMap.get(uid);
    if (idx === undefined) return undefined;
    return this.masterList[idx];
  }

  /**
   * Retrieves the master list of all project records.
   *
   * @returns An array containing all Projects in the store.
   */
  public getRows(): Project[] {
    return this.masterList;
  }

  /**
   * Retrieves the UID of the most recently mutated project row.
   *
   * @returns The UID string.
   */
  public getLatestUpdatedUid(): string {
    return this.latestUpdatedUid;
  }

  /**
   * Retrieves the current snapshot of computed system aggregates.
   *
   * @returns The DashboardMetrics object.
   */
  public getMetrics(): DashboardMetrics {
    return this.metrics;
  }

  /**
   * Updates a batch of telemetry records in-place.
   * Leverages O(1) index map lookups and computes aggregates incrementally to prevent CPU lag.
   *
   * @param updates - Batch of telemetry row mutations.
   */
  public updateBatch(updates: TelemetryUpdate[]): void {
    if (this.masterList.length === 0) return;

    let metricsChanged = false;
    let storeChanged = false;

    updates.forEach((update) => {
      const index = this.uidToRowMap.get(update.internal_uid);
      if (index === undefined) return;

      const oldRow = this.masterList[index];
      const newRow = { ...oldRow };
      let rowChanged = false;

      // Scan and merge fields, calculating deltas where metrics are impacted
      Object.keys(update).forEach((key) => {
        if (key === 'internal_uid') return;

        let newValue = update[key];
        if (typeof newValue === 'number' && isNaN(newValue)) {
          newValue = 0;
        }
        const oldValue = (oldRow as unknown as Record<string, string | number | boolean | undefined>)[key];

        if (newValue !== oldValue) {
          (newRow as unknown as Record<string, string | number | boolean | undefined>)[key] = newValue;
          rowChanged = true;

          // Track metric deltas
          if (key === 'annual_savings_usd') {
            const savingsVal = typeof newValue === 'number' ? newValue : parseInt(String(newValue), 10) || 0;
            const savingsDelta = savingsVal - (oldRow.annual_savings_usd || 0);
            this.metrics.totalSavings += savingsDelta;
            newRow.annual_savings_usd = savingsVal;
            metricsChanged = true;
          } else if (key === 'roi_percent') {
            const roiVal = typeof newValue === 'number' ? newValue : parseFloat(String(newValue)) || 0;
            const roiDelta = roiVal - (oldRow.roi_percent || 0);
            this.metrics.totalRoiSum += roiDelta;
            newRow.roi_percent = roiVal;
            metricsChanged = true;
          } else if (key === 'robots_deployed') {
            const robotsVal = typeof newValue === 'number' ? newValue : parseInt(String(newValue), 10) || 0;
            const robotsDelta = robotsVal - (oldRow.robots_deployed || 0);
            this.metrics.robotCount += robotsDelta;
            newRow.robots_deployed = robotsVal;
            metricsChanged = true;
          } else if (key === 'project_status') {
            if (oldValue === 'Active' && newValue !== 'Active') {
              this.metrics.activeProjects--;
              metricsChanged = true;
            } else if (oldValue !== 'Active' && newValue === 'Active') {
              this.metrics.activeProjects++;
              metricsChanged = true;
            }
          } else if (key === 'annual_revenue_usd') {
            const revVal = typeof newValue === 'number' ? newValue : parseInt(String(newValue), 10) || 0;
            const revDelta = revVal - (oldRow.annual_revenue_usd || 0);
            this.metrics.totalRevenue += revDelta;
            newRow.annual_revenue_usd = revVal;
            metricsChanged = true;
          } else if (key === 'customer_count') {
            const custVal = typeof newValue === 'number' ? newValue : parseInt(String(newValue), 10) || 0;
            const custDelta = custVal - (oldRow.customer_count || 0);
            this.metrics.totalCustomers += custDelta;
            newRow.customer_count = custVal;
            metricsChanged = true;
          }
        }
      });

      if (rowChanged) {
        this.masterList[index] = newRow;
        storeChanged = true;
        this.notifyRow(update.internal_uid);
        this.latestUpdatedUid = update.internal_uid;
      }
    });

    if (metricsChanged) {
      this.metrics.averageRoi =
        this.metrics.totalProjectCount > 0
          ? this.metrics.totalRoiSum / this.metrics.totalProjectCount
          : 0;
      // Clone metrics to create a new object reference for useSyncExternalStore comparison
      this.metrics = { ...this.metrics };
      this.notifyMetrics();
    }

    if (storeChanged) {
      // Clone masterList to create a new array reference for useSyncExternalStore comparison
      this.masterList = [...this.masterList];
      this.notifyStore();
    }
  }

  /**
   * Subscribes a listener function to updates for a specific row UID.
   *
   * @param uid - The unique identifier of the row to monitor.
   * @param callback - The function to run when the row updates.
   * @returns An unsubscribe cleanup function.
   */
  public subscribeToRow(uid: string, callback: () => void): () => void {
    if (!this.rowSubscribers.has(uid)) {
      this.rowSubscribers.set(uid, new Set());
    }
    this.rowSubscribers.get(uid)!.add(callback);

    return () => {
      this.unsubscribe(uid, callback);
    };
  }

  /**
   * Subscribes a listener function to updates for global aggregations.
   *
   * @param callback - The function to run when aggregate metrics update.
   * @returns An unsubscribe cleanup function.
   */
  public subscribeToMetrics(callback: () => void): () => void {
    this.metricsSubscribers.add(callback);
    return () => {
      this.metricsSubscribers.delete(callback);
    };
  }

  /**
   * Subscribes a listener function to updates for the master store state (e.g. list structure changes).
   *
   * @param callback - The function to run when structural changes occur.
   * @returns An unsubscribe cleanup function.
   */
  public subscribeToStore(callback: () => void): () => void {
    this.storeSubscribers.add(callback);
    return () => {
      this.storeSubscribers.delete(callback);
    };
  }

  /**
   * Removes a subscription for a specific row UID.
   *
   * @param uid - The unique identifier of the row.
   * @param callback - The listener function to remove.
   */
  public unsubscribe(uid: string, callback: () => void): void {
    const subs = this.rowSubscribers.get(uid);
    if (subs) {
      subs.delete(callback);
      if (subs.size === 0) {
        this.rowSubscribers.delete(uid);
      }
    }
  }

  /**
   * Destroys the store instance, releasing all memory references and clearing subscriptions.
   */
  public destroy(): void {
    this.masterList = [];
    this.uidToRowMap.clear();
    this.rowSubscribers.clear();
    this.metricsSubscribers.clear();
    this.storeSubscribers.clear();
    this.metrics = {
      totalSavings: 0,
      averageRoi: 0,
      activeProjects: 0,
      robotCount: 0,
      totalRoiSum: 0,
      totalProjectCount: 0,
      totalRevenue: 0,
      totalCustomers: 0,
    };
  }

  /**
   * Notifies subscribers of a specific row UID.
   */
  private notifyRow(uid: string): void {
    const subs = this.rowSubscribers.get(uid);
    if (subs) {
      subs.forEach((cb) => cb());
    }
  }

  /**
   * Notifies subscribers monitoring global aggregates.
   */
  private notifyMetrics(): void {
    this.metricsSubscribers.forEach((cb) => cb());
  }

  /**
   * Notifies general store subscribers monitoring list-wide changes.
   */
  private notifyStore(): void {
    this.storeSubscribers.forEach((cb) => cb());
  }
}
