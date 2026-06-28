import { RpaStore } from './store';
import { TelemetryUpdate, Project } from './types';

/**
 * StreamScheduler operates as the orchestration layer between dataStream.js and the RpaStore.
 * It manages pause/resume operations, queues streaming batches, performs update deduplication,
 * and schedules controlled flushes to the store aligned with browser frames.
 */
export class StreamScheduler {
  private store: RpaStore;
  private queue: TelemetryUpdate[] = [];
  private isPaused: boolean = false;
  private isConnected: boolean = false;
  private flushFrameId: number | null = null;
  private csvUrl: string;

  /**
   * Constructs the StreamScheduler.
   *
   * @param store - The RpaStore instance that receives flushed updates.
   * @param csvUrl - Path to the project database CSV file.
   */
  constructor(store: RpaStore, csvUrl: string = '/automation_projects.csv') {
    this.store = store;
    this.csvUrl = csvUrl;
  }

  /**
   * Initializes the scheduler, attaches the telemetry callback hook, and starts the render loop.
   */
  public start(): void {
    if (this.isConnected) return;
    this.isConnected = true;

    if (typeof window !== 'undefined') {
      const windowRecord = window as unknown as Record<string, unknown>;
      
      // Register this instance as the currently active scheduler
      windowRecord.__active_rpa_scheduler__ = this;

      // Register the forwarder once to prevent console warnings and lost callbacks during dev hot-reloads
      if (!windowRecord.__rpa_forwarder_registered__) {
        windowRecord.__rpa_forwarder_registered__ = true;

        const initRpaStream = windowRecord.initializeRpaStream;
        if (typeof initRpaStream === 'function') {
          (initRpaStream as (callback: (batch: TelemetryUpdate[]) => void, url: string) => void)((batch: TelemetryUpdate[]) => {
            const activeScheduler = windowRecord.__active_rpa_scheduler__ as StreamScheduler | undefined;
            if (activeScheduler) {
              activeScheduler.handleIncomingBatch(batch);
            }
          }, this.csvUrl);
          console.log("📡 [StreamScheduler] Connected global telemetry firehose via dataStream.js forwarder.");
        } else {
          console.error("❌ [StreamScheduler] window.initializeRpaStream is missing from window scope.");
        }
      } else {
        console.log("📡 [StreamScheduler] Attached to existing global telemetry forwarder.");
      }
    }

    this.startFlushLoop();
  }

  /**
   * Queues an incoming batch of telemetry updates.
   *
   * @param batch - Telemetry updates from the streaming callback.
   */
  private handleIncomingBatch(batch: TelemetryUpdate[]): void {
    if (!this.isConnected) return;
    this.queue.push(...batch);

    if (this.queue.length > 5000) {
      this.queue = this.queue.slice(-4000);
      if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️ [StreamScheduler] Telemetry backpressure detected. Retention sliced to last 4000 elements.');
      }
    }
  }

  /**
   * Starts the requestAnimationFrame loop for flushing changes to the store.
   */
  private startFlushLoop(): void {
    const loop = () => {
      if (!this.isPaused && this.queue.length > 0) {
        this.flush();
      }
      if (this.isConnected) {
        this.flushFrameId = requestAnimationFrame(loop);
      }
    };
    this.flushFrameId = requestAnimationFrame(loop);
  }

  /**
   * Flushes and deduplicates the accumulated queue of updates into the RpaStore.
   */
  public flush(): void {
    if (this.queue.length === 0) return;

    // Deduplicate updates in-queue to only process the latest state per UID
    const dedupedMap = new Map<string, TelemetryUpdate>();
    this.queue.forEach((update) => {
      const existing = dedupedMap.get(update.internal_uid);
      if (existing) {
        dedupedMap.set(update.internal_uid, { ...existing, ...update });
      } else {
        dedupedMap.set(update.internal_uid, update);
      }
    });

    const batchToFlush = Array.from(dedupedMap.values());
    this.queue = [];

    // Push updates to state store
    this.store.updateBatch(batchToFlush);
  }

  /**
   * Pauses updating the store. Telemetry keeps queueing in the background.
   */
  public pause(): void {
    this.isPaused = true;
    console.log("⏸️ [StreamScheduler] Stream flushing paused.");
  }

  /**
   * Resumes updates, immediately flushing accumulated backlog.
   */
  public resume(): void {
    this.isPaused = false;
    console.log("▶️ [StreamScheduler] Stream flushing resumed.");
    this.flush();
  }

  /**
   * Terminates the scheduler loop and releases resources.
   */
  public destroy(): void {
    this.isConnected = false;
    if (this.flushFrameId !== null) {
      cancelAnimationFrame(this.flushFrameId);
      this.flushFrameId = null;
    }
    this.queue = [];
    
    if (typeof window !== 'undefined') {
      const windowRecord = window as unknown as Record<string, unknown>;
      if (windowRecord.__active_rpa_scheduler__ === this) {
        windowRecord.__active_rpa_scheduler__ = null;
      }
    }
    
    console.log("🛑 [StreamScheduler] Destroyed stream loop connection.");
  }

  /**
   * Checks whether the scheduler is currently paused.
   *
   * @returns True if paused, false otherwise.
   */
  public getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Generates a deep clone snapshot of the master list for worker analytics ingestion.
   *
   * @returns An immutable copy of the raw projects list.
   */
  public getSnapshot(): Project[] {
    return structuredClone(this.store.getRows());
  }

  /**
   * Checks whether telemetry is actively streaming.
   *
   * @returns True if streaming, false if paused or idle.
   */
  public getIsStreaming(): boolean {
    return this.isConnected && !this.isPaused;
  }

  /**
   * Returns the current backlog queue size.
   *
   * @returns Length of the queue array.
   */
  public getQueueSize(): number {
    return this.queue.length;
  }
}
