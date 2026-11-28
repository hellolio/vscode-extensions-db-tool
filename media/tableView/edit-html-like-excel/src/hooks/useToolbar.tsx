import { useState, useCallback } from 'react';

export interface ToolbarAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface UseToolbarOptions {
  onRefresh?: () => void;
  onSave?: () => void;
  onAdd?: () => void;
  onDelete?: () => void;
}

export interface UseToolbarResult {
  actions: ToolbarAction[];
  handleAction: (actionId: string) => void;
}

export function useToolbar(options?: UseToolbarOptions): UseToolbarResult {
  const [actions] = useState<ToolbarAction[]>([
    { 
      id: 'refresh', 
      label: 'refresh',
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
    },
    { 
      id: 'save', 
      label: 'save',
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
    },
    { 
      id: 'add', 
      label: 'add',
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
    },
    { 
      id: 'delete', 
      label: 'delete',
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
    },
    { 
      id: 'export', 
      label: 'exportExcel',
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
    },
    { 
      id: 'import', 
      label: 'importExcel',
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
    },
  ]);

  const handleAction = useCallback((actionId: string) => {
    console.log('Toolbar action:', actionId);
    if (actionId === 'refresh') {
      options?.onRefresh?.();
    };
    if (actionId === 'save') {
      options?.onSave?.();
    }
    if (actionId === 'add') {
      options?.onAdd?.();
    }
    if (actionId === 'delete') {
      options?.onDelete?.();
    }
  }, [options]);

  return {
    actions,
    handleAction,
  };
}
