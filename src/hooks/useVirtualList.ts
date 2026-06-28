import { useState, useEffect, useLayoutEffect, useRef } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface UseVirtualListParams {
  containerRef: React.RefObject<HTMLElement | null>;
  rowHeight: number;
  totalItems: number;
  overscan?: number;
}

interface UseVirtualListResult {
  startIndex: number;
  endIndex: number;
  totalHeight: number;
  offsetY: number;
}

/**
 * Custom hook to calculate the slice of items visible in a scrollable container.
 * Throttles scroll position updates via requestAnimationFrame and only updates React state
 * when the start or end index actually changes.
 */
export function useVirtualList({
  containerRef,
  rowHeight,
  totalItems,
  overscan = 10,
}: UseVirtualListParams): UseVirtualListResult {
  const [range, setRange] = useState({ startIndex: 0, endIndex: 0 });

  // Use refs to store changing variables to avoid tearing or re-binding event listeners
  const totalItemsRef = useRef(totalItems);
  const rowHeightRef = useRef(rowHeight);
  const overscanRef = useRef(overscan);

  useIsomorphicLayoutEffect(() => {
    totalItemsRef.current = totalItems;
    rowHeightRef.current = rowHeight;
    overscanRef.current = overscan;
  }, [totalItems, rowHeight, overscan]);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId: number | null = null;

    const updateRange = () => {
      const scrollTop = container.scrollTop;
      const clientHeight = container.clientHeight;
      const currentTotalItems = totalItemsRef.current;
      const currentRowHeight = rowHeightRef.current;
      const currentOverscan = overscanRef.current;

      const calculatedStart = Math.floor(Math.max(0, scrollTop - 44) / currentRowHeight);
      const calculatedEnd = Math.ceil(Math.max(0, scrollTop + clientHeight - 44) / currentRowHeight);

      const startIndex = Math.max(0, calculatedStart - currentOverscan);
      const endIndex = Math.min(currentTotalItems, calculatedEnd + currentOverscan);


      setRange((prev) => {
        if (prev.startIndex === startIndex && prev.endIndex === endIndex) {
          return prev;
        }
        return { startIndex, endIndex };
      });
    };

    const handleScroll = () => {
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(() => {
          updateRange();
          animationFrameId = null;
        });
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(() => {
          updateRange();
          animationFrameId = null;
        });
      }
    });

    // Compute range initially
    updateRange();

    container.addEventListener('scroll', handleScroll, { passive: true });
    resizeObserver.observe(container);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [containerRef]);

  // Handle changes in totalItems directly when data loads or updates
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const clientHeight = container.clientHeight;

    const calculatedStart = Math.floor(Math.max(0, scrollTop - 44) / rowHeight);
    const calculatedEnd = Math.ceil(Math.max(0, scrollTop + clientHeight - 44) / rowHeight);

    const startIndex = Math.max(0, calculatedStart - overscan);
    const endIndex = Math.min(totalItems, calculatedEnd + overscan);


    setRange((prev) => {
      if (prev.startIndex === startIndex && prev.endIndex === endIndex) {
        return prev;
      }
      return { startIndex, endIndex };
    });
  }, [totalItems, rowHeight, overscan, containerRef]);

  const { startIndex, endIndex } = range;
  const totalHeight = totalItems * rowHeight;
  const offsetY = startIndex * rowHeight;

  return {
    startIndex,
    endIndex,
    totalHeight,
    offsetY,
  };
}
