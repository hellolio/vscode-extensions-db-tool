import { ReactGrid } from "@silevis/reactgrid";
import { useApp } from "./app";

export default function App() {
  const {
    columns,
    updatedRows,
    actions,
    handleAction,
    filterConfig,
    handleFilterChange,
    handleChanges,
    handleDoubleClick,
    handleColumnResize,
    onSelectionChanged,
  } = useApp();

  const totalWidth = columns.reduce((sum, col) => sum + (col.width || 150), 0);

  return (
    <div className="app-container">
      <div 
        onDoubleClick={handleDoubleClick}
      >
        <div className="toolbar">
          {actions.map(action => (
            <button 
              key={action.id} 
              className="toolbar-btn"
              onClick={() => handleAction(action.id)}
              title={action.label}
            >
              {action.icon}
            </button>
          ))}
        </div>
        {/* <div className="toolbar-divider" /> */}
        <div className="filter-row" style={{ width: totalWidth }}>
          {columns.map((col) => (
            <div 
              key={col.columnId} 
              className="filter-cell"
              style={{ width: col.width }}
            >
              <svg 
                className="filter-icon"
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <input
                type="text"
                placeholder={`filter`}
                value={filterConfig[col.columnId as string] || ''}
                onChange={(e) => handleFilterChange(col.columnId as string, e.target.value)}
                className="filter-input"
              />
            </div>
          ))}
        </div>
        <ReactGrid
          rows={updatedRows}
          columns={columns}
          onCellsChanged={handleChanges}
          onColumnResized={handleColumnResize}
          onSelectionChanged={onSelectionChanged}
          enableRangeSelection
          stickyTopRows={1}
        />
      </div>
    </div>
  );
}
