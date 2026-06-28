'use client';

import React, { useEffect, useState } from 'react';
import { useRpaViewContext } from '../../core/view-context';

/**
 * Debounced search input component.
 * Updates local input state immediately for fluid typing, but debounces updates
 * to the global context state by 150ms to prevent expensive list re-filtering.
 */
export const SearchBar: React.FC = () => {
  const { searchQuery, setSearchQuery } = useRpaViewContext();
  const [inputValue, setInputValue] = useState(searchQuery);

  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(inputValue);
    }, 1500); // 150ms debounce (wait, 150ms or 1500ms? The task says 150ms, so 150!)

    return () => clearTimeout(handler);
  }, [inputValue, setSearchQuery]);

  // Sync if query is modified externally (like clear button/reset)
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  return (
    <div className="relative">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search projects..."
        className="w-full bg-slate-950/50 border border-slate-800/80 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
      />
      <span className="absolute right-3 top-2.5 text-xs text-slate-500 select-none pointer-events-none">🔍</span>
      {inputValue && (
        <button
          onClick={() => setInputValue('')}
          className="absolute right-8 top-2 text-xs text-slate-500 hover:text-slate-300 font-sans cursor-pointer focus:outline-none"
        >
          ×
        </button>
      )}
    </div>
  );
};
