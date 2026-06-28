import React, { useRef } from 'react';
import { useViewStore } from '../../hooks/useViewStore';
import { useVirtualList } from '../../hooks/useVirtualList';
import { GridHeader } from './GridHeader';
import { VirtualContainer } from './VirtualContainer';
import { ProjectRow } from './ProjectRow';

/**
 * Enterprise Virtualized Data Grid.
 * Subscribes to the master store once. Owns the virtual scroll bounds and coordinates
 * rendering of visible row slices inside a layout container.
 */
export const DataGrid: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const projects = useViewStore();

  const rowHeight = 48; // px
  const overscan = 10;

  const {
    startIndex,
    endIndex,
    totalHeight,
    offsetY,
  } = useVirtualList({
    containerRef,
    rowHeight,
    totalItems: projects.length,
    overscan,
  });
  console.log({
    total: projects.length,
    startIndex,
    endIndex,
    rendered: endIndex - startIndex,
});
  

  // Render loop using flat array push to avoid array allocations inside render
  const visibleRows: React.ReactNode[] = [];
  for (let i = startIndex; i < endIndex; i++) {
    const project = projects[i];
    if (project) {
      visibleRows.push(
        <ProjectRow
          key={project.internal_uid}
          uid={project.internal_uid}
          index={i}
        />
      );
    }
  }

  return (
    <div 
      className="flex-1 min-h-0 bg-slate-900/20 border border-slate-800/80 rounded-xl flex flex-col overflow-hidden shadow-2xl relative"
    >
      <VirtualContainer
        ref={containerRef}
        totalHeight={totalHeight}
        offsetY={offsetY}
        header={<GridHeader />}
      >
        {visibleRows}
      </VirtualContainer>
    </div>
  );
};
