export type SortDirection = 'asc' | 'desc' | 'none';

export interface SortState {
  columnId: string;
  direction: SortDirection;
}

export interface SortConfig {
  columnId: string;
  direction: SortDirection;
}

export function toggleSort(currentSort: SortConfig | null, columnId: string): SortConfig {
  if (!currentSort || currentSort.columnId !== columnId) {
    return { columnId, direction: 'asc' };
  }
  
  if (currentSort.direction === 'asc') {
    return { columnId, direction: 'desc' };
  }
  
  return { columnId, direction: 'none' } as SortConfig;
}

export function sortData<T extends Record<string, unknown>>(
  data: T[],
  sortConfig: SortConfig | null
): T[] {
  if (!sortConfig || sortConfig.direction === 'none') {
    return data;
  }

  const columnId = sortConfig.columnId;
  const direction = sortConfig.direction;

  return [...data].sort((a, b) => {
    const aVal = a[columnId];
    const bVal = b[columnId];

    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    let comparison = 0;
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      comparison = aVal - bVal;
    } else {
      comparison = String(aVal).localeCompare(String(bVal));
    }

    return direction === 'desc' ? -comparison : comparison;
  });
}
