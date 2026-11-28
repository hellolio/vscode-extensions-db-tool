import { useState, useMemo, useEffect } from "react";
import {
  type Column,
  type CellChange,
  type DefaultCellTypes,
  type Id,
  Range as RGRange
} from "@silevis/reactgrid";
import { useToolbar } from "./hooks/useToolbar";
import { useGridSort } from "./hooks/useGridSort";
import { useGridFilter } from "./hooks/useGridFilter";
import { convertDataToRows} from "./utils/gridUtils";

import "./App.css";


import { nanoid } from "nanoid";
import type { AnyRow, DbTableData } from "./utils/dataType";


declare global {
  interface VscodeAPI {
    postMessage: (message: unknown) => void;
    getState?: () => unknown;
    setState?: (state: unknown) => void;
  }
  interface Window {
    acquireVsCodeApi?: () => VscodeAPI
  }
}

let vscode: VscodeAPI | null = null

if (typeof window.acquireVsCodeApi === 'function') {
  vscode = window.acquireVsCodeApi()
}


export function useApp() {
  let rowIdKey = "rowId";

  const rows: AnyRow[] = [
    {"id":11,"name": "aa","age":111},
    {"id":22,"name": "bb","age":222}
  ]
  const testHeader = ["id","name","age"]

  // 如果原对象里有 rowId 字段，就用一个安全前缀，循环生成直到唯一
  while (rowIdKey in testHeader) {
    rowIdKey = "_" + rowIdKey;
  }
  const testData = rows.map(item => ({
    ...item,
    [rowIdKey]: nanoid()
  }));

  const [columnNames, setColumnNames] = useState<string[]>(testHeader);

  const [columns, setColumns] = useState<Column[]>(() => testHeader.map(name => ({ columnId: name, width: 150, resizable: true })));
  const [data, setData] = useState<AnyRow[]>(testData);
  const [initialData, setInitialData] = useState<AnyRow[]>(testData);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const { sortOrder, handleHeaderClick, getSortDirection } = useGridSort(data, {
    columns,
  });

  const { filterOrder, filterConfig, handleFilterChange } = useGridFilter(data, { columns });

  const displayOrder = filterOrder.map(i => sortOrder[i] ?? i);

  const modifiedRows = useMemo(() => {
    const modified: AnyRow[] = [];
    data.forEach(row => {
      const rowId = row[rowIdKey] as string;
      const initialRow = initialData.find(r => r[rowIdKey] === rowId);
      if (initialRow) {
        const isModified = Object.keys(row).some(key => {
          if (key === rowIdKey) return false;
          return (row as AnyRow)[key] !== (initialRow as AnyRow)[key];
        });
        if (isModified) {
          modified.push(row);
        }
      }
    });
    return modified;
  }, [data, initialData, rowIdKey]);

  const addedRows = useMemo(() => {
    const added: AnyRow[] = [];
    data.forEach(row => {
      const rowId = row[rowIdKey] as string;
      const initialRow = initialData.find(r => r[rowIdKey] === rowId);
      if (!initialRow) {
        added.push(row);
      }
    });
    return added;
  }, [data, initialData, rowIdKey]);

  const deletedRows = useMemo(() => {
    const deleted: AnyRow[] = [];
    initialData.forEach(row => {
      const rowId = row[rowIdKey] as string;
      const existsInData = data.some(r => r[rowIdKey] === rowId);
      if (!existsInData) {
        deleted.push(row);
      }
    });
    return deleted;
  }, [data, initialData, rowIdKey]);

  const { actions, handleAction } = useToolbar({
    onRefresh: () => {
      vscode?.postMessage({ command: "webviewReady" });
    },
    onSave: () => {
      const removeRowId = (rows: AnyRow[]) => rows.map(row => {
        const { [rowIdKey]: _, ...rest } = row;
        return rest;
      });
      vscode?.postMessage({ 
        command: "saveData", 
        data: { 
          modified: removeRowId(modifiedRows), 
          added: removeRowId(addedRows), 
          deleted: removeRowId(deletedRows) 
        } 
      });
    },
    onAdd: () => {
      const newRow: AnyRow = { [rowIdKey]: nanoid() };
      columnNames.forEach(col => {
        newRow[col] = '';
      });
      setData([...data, newRow]);
    },
    onDelete: () => {
      console.log("onDelete:",selectedRows);
      if (selectedRows.length === 0) return;
      setData(data.filter(row => !selectedRows.includes(row[rowIdKey] as string)));
      setSelectedRows([]);
    }
  });

  const handleChanges = (changes: CellChange<DefaultCellTypes>[]) => {
    const updatedData = [...data];
    
    changes.forEach(change => {
      if (change.rowId === 'header') return;
      
      const rowIndex = updatedData.findIndex(row => row[rowIdKey] === change.rowId);
      if (rowIndex !== -1) {
        const colId = change.columnId as string;
        const newCell = change.newCell as { text?: string };
        updatedData[rowIndex] = { 
          ...updatedData[rowIndex], 
          [colId]: newCell.text ?? ''
        };
      }
    });

    setData(updatedData);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const cell = target.closest('.rg-header-cell');
    if (cell) {
      const colIdx = cell.getAttribute('data-cell-colidx');
      if (colIdx !== null) {
        const colId = columns[parseInt(colIdx)]?.columnId as string;
        if (colId) {
          handleHeaderClick(colId);
        }
      }
    }
  };

  const handleColumnResize = (ci: Id, width: number) => {
    setColumns((prevColumns) => {
      const columnIndex = prevColumns.findIndex(el => el.columnId === ci);
      const resizedColumn = prevColumns[columnIndex];
      const updatedColumn = { ...resizedColumn, width };
      prevColumns[columnIndex] = updatedColumn;
      return [...prevColumns];
    });
  }

  const onSelectionChanged = (selectedRanges: RGRange[]) => {
    console.log("onSelectionChanged:",selectedRanges);
    const rowIds = selectedRanges
      .flatMap(range => {
        const rows: string[] = [];
        const rangeAny = range as unknown as { rows: { rowId: string }[] };
        for (const row of rangeAny.rows) {
          const matchedRow = data.find(d => d[rowIdKey] === row.rowId);
          if (matchedRow) {
            rows.push(matchedRow[rowIdKey] as string);
          }
        }
        return rows;
      });
    setSelectedRows([...new Set(rowIds)]);
    console.log("rowIds:",rowIds);
  };
  const updatedRows = useMemo(
    () => convertDataToRows(data, displayOrder, columnNames, rowIdKey, getSortDirection),
    [data, displayOrder, columnNames, rowIdKey, getSortDirection]
  );



  useEffect(() => {
    vscode?.postMessage({ command: "webviewReady" });

    window.addEventListener("message", (event: MessageEvent) => {
      const message = event.data as { command?: string, data: DbTableData };
      if (message.command === "render") {
        const filteredHeaders = message.data.headers.filter(h => h !== 'ctid');
        setColumnNames(filteredHeaders);
        setColumns(
          () => filteredHeaders.map(name => ({ columnId: name, width: 150, resizable: true }))
        );

        const rows: AnyRow[] = message.data?.rows;
        // 如果原对象里有 rowId 字段，就用一个安全前缀，循环生成直到唯一
        while (rowIdKey in filteredHeaders) {
          rowIdKey = "_" + rowIdKey;
        }

        const l = rows.map(item => ({
          ...item,
          [rowIdKey]:nanoid()
        }));
        setData(l)
        setInitialData(l)
      }
    });
  }, []);

  return {
    columns,
    updatedRows,
    actions,
    handleAction,
    filterConfig,
    handleFilterChange,
    handleChanges,
    handleDoubleClick,
    handleColumnResize,
    selectedRows,
    onSelectionChanged,
  };
}