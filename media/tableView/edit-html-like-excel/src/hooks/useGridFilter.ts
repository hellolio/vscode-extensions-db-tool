import { useState, useCallback, useEffect, useRef } from 'react';
import { type Column } from '@silevis/reactgrid';

export interface FilterConfig {
  [columnId: string]: string;
}

export function useGridFilter<T extends Record<string, unknown>>(
  data: T[],
  _options: { columns: Column[] }
): {
  filterOrder: number[];
  filterConfig: FilterConfig;
  handleFilterChange: (columnId: string, value: string) => void;
  clearFilter: (columnId: string) => void;
} {
  const [filterConfig, setFilterConfig] = useState<FilterConfig>({});
  const [filterOrder, setFilterOrder] = useState<number[]>(data.map((_, i) => i));

  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    const filterKeys = Object.keys(filterConfig);
    if (filterKeys.length === 0) {
      setFilterOrder(data.map((_, i) => i));
      return;
    }

    const newOrder = dataRef.current.map((_, i) => i).filter(index => {
      const row = dataRef.current[index];
      return filterKeys.every(columnId => {
        const filterValue = filterConfig[columnId].toLowerCase();
        if (!filterValue) return true;
        const cellValue = String(row[columnId] ?? '').toLowerCase();
        return cellValue.includes(filterValue);
      });
    });

    setFilterOrder(newOrder);
  }, [filterConfig, data]);

  const handleFilterChange = useCallback((columnId: string, value: string) => {
    setFilterConfig(prev => ({
      ...prev,
      [columnId]: value
    }));
  }, []);

  const clearFilter = useCallback((columnId: string) => {
    setFilterConfig(prev => {
      const newConfig = { ...prev };
      delete newConfig[columnId];
      return newConfig;
    });
  }, []);

  return {
    filterOrder,
    filterConfig,
    handleFilterChange,
    clearFilter,
  };
}
