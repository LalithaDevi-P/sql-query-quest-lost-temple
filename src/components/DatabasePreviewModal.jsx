import React, { useEffect, useState } from 'react';
import { Database, Play, X, Table2 } from 'lucide-react';
import { executeReadOnlyQuery } from '../database/sqlEngine';

const TABLE_QUERIES = {
  explorers: 'SELECT * FROM explorers;',
  treasures: 'SELECT * FROM treasures;',
};

export default function DatabasePreviewModal({ mode = 'modal', onClose }) {
  const [selectedTable, setSelectedTable] = useState('explorers');
  const [data, setData] = useState({ columns: [], rows: [] });
  const [loading, setLoading] = useState(true);

  const runTablePreview = async (tableName) => {
    setSelectedTable(tableName);
    setLoading(true);
    try {
      const res = await executeReadOnlyQuery(TABLE_QUERIES[tableName]);
      setData(res);
    } catch {
      setData({ columns: [], rows: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runTablePreview('explorers');
  }, []);

  const content = (
    <div className={`db-archive-box ${mode === 'inline' ? 'db-archive-box--inline' : ''}`}>
      <div className="db-archive-header">
        <div className="db-archive-title">
          <Database size={16} />
          <span>TEMPLE DATABASE ARCHIVES (READ-ONLY)</span>
        </div>
        {mode === 'modal' && onClose && (
          <button
            type="button"
            className="btn-ghost-xs"
            onClick={onClose}
            aria-label="Close Database Archives"
          >
            <X size={15} />
            <span>Close</span>
          </button>
        )}
      </div>

      <div className="db-archive-tabs">
        <button
          type="button"
          className={`db-tab-btn ${selectedTable === 'explorers' ? 'db-tab-btn--active' : ''}`}
          onClick={() => runTablePreview('explorers')}
        >
          <Play size={12} fill="currentColor" />
          <code>SELECT * FROM explorers;</code>
        </button>
        <button
          type="button"
          className={`db-tab-btn ${selectedTable === 'treasures' ? 'db-tab-btn--active' : ''}`}
          onClick={() => runTablePreview('treasures')}
        >
          <Play size={12} fill="currentColor" />
          <code>SELECT * FROM treasures;</code>
        </button>
      </div>

      <div className="db-archive-meta">
        <span>
          <Table2 size={13} /> Table: <strong>{selectedTable}</strong>
        </span>
        <span>
          {loading ? 'Querying SQL.js...' : `${data.rows.length} records stored`}
        </span>
      </div>

      <div className="results-table-wrap db-archive-table-wrap">
        {loading ? (
          <div className="results-empty">Loading temple records...</div>
        ) : (
          <table className="results-table">
            <thead>
              <tr>
                {data.columns.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cell === null ? 'NULL' : String(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  if (mode === 'inline') {
    return content;
  }

  return (
    <div
      className="db-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Temple Database Tables"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      {content}
    </div>
  );
}
