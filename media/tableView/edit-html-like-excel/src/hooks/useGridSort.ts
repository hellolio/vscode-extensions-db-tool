import { useState, useCallback, useMemo } from 'react';
import { type Column } from '@silevis/reactgrid';
import { type SortConfig, type SortDirection } from '../utils/sortUtils';

export interface UseGridSortOptions {
  columns: Column[];
  initialSortColumnId?: string;
}

export function useGridSort<T extends Record<string, unknown>>(
  data: T[],
  options: UseGridSortOptions
): {
  sortOrder: number[];
  sortConfig: SortConfig | null;
  handleHeaderClick: (columnId: string) => void;
  getSortDirection: (columnId: string) => SortDirection;
} {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(() => {
    if (options.initialSortColumnId) {
      return { columnId: options.initialSortColumnId, direction: 'asc' };
    }
    return null;
  });

  const sortOrder = useMemo(() => {
    if (!sortConfig) {
      return data.map((_, i) => i);
    }

    return [...data.keys()].sort((a, b) => {
      const aVal = data[a][sortConfig.columnId];
      const bVal = data[b][sortConfig.columnId];

      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      let comparison = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      return sortConfig.direction === 'desc' ? -comparison : comparison;
    });
  }, [data, sortConfig]);

  const handleHeaderClick = useCallback((columnId: string) => {
    setSortConfig(prev => {
      let newDirection: SortDirection = 'asc';
      
      if (prev?.columnId === columnId) {
        if (prev.direction === 'asc') {
          newDirection = 'desc';
        } else if (prev.direction === 'desc') {
          newDirection = 'none';
        }
      }
      
      if (newDirection === 'none') {
        return null;
      }

      return { columnId, direction: newDirection };
    });
  }, []);

  const getSortDirection = useCallback((columnId: string): SortDirection => {
    if (!sortConfig || sortConfig.columnId !== columnId) {
      return 'none';
    }
    return sortConfig.direction;
  }, [sortConfig]);

  return {
    sortOrder,
    sortConfig,
    handleHeaderClick,
    getSortDirection,
  };
}
