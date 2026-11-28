import type { Row, DefaultCellTypes, Id } from "@silevis/reactgrid";
import type { AnyRow } from "./dataType";

export function convertDataToRows(
  data: readonly AnyRow[],
  indices: number[],
  columns: readonly string[],
  rowIdKey: string,
  getSortDirection: (colId: string) => 'asc' | 'desc' | 'none'
): Row<DefaultCellTypes>[] {
  const headerRow: Row<DefaultCellTypes> = {
    rowId: 'header' as Id,
    cells: columns.map(name => {
      const direction = getSortDirection(name);
      const arrow = direction === 'asc' ? ' ▲' : direction === 'desc' ? ' ▼' : '';
      return {
        type: "header" as const,
        text: `${name}${arrow}`
      };
    })
  };
  
  const dataRows: Row<DefaultCellTypes>[] = indices.map(index => {
    const row = data[index];
    if (!row) {
      return {
        rowId: index as Id,
        cells: columns.map(() => ({ type: "text" as const, text: "" }))
      };
    }
    return {
      rowId: (row[rowIdKey] ?? index) as Id,
      cells: columns.map(col => ({
        type: "text" as const,
        text: String((row as AnyRow)[col] ?? "")
      }))
    };
  });

  return [headerRow, ...dataRows];
}
