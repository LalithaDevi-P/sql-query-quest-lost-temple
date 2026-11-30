import React from 'react';
import { Table2, AlertOctagon, CheckCircle2, XCircle } from 'lucide-react';

export default function QueryResults({ result, error, evaluation }) {
  return (
    <div className="results-shell">
      <div className="results-bar">
        <div className="results-title">
          <Table2 size={14} />
          <span>CHAMBER ORACLE OUTPUT</span>
        </div>
        {result && !error && (
          <span className="results-count">
            {result.rows.length} row{result.rows.length !== 1 ? 's' : ''} returned
          </span>
        )}
      </div>

      {/* Submission Evaluation Banner */}
      {evaluation && (
        <div
          className={`eval-banner ${evaluation.passed ? 'eval-banner--pass' : 'eval-banner--fail'}`}
          role="status"
        >
          {evaluation.passed ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>{evaluation.message}</span>
        </div>
      )}

      {/* SQL or Restriction Error */}
      {error && (
        <div className="sql-error-box" role="alert">
          <AlertOctagon size={18} />
          <div>
            <strong>Query Rejected</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Empty initial state */}
      {!result && !error && (
        <div className="results-empty">
          Run your SQL query above to reveal the temple ledger output.
        </div>
      )}

      {/* Results Table */}
      {result && !error && (
        <div className="results-table-wrap">
          {result.columns.length === 0 ? (
            <div className="results-empty">Query executed, but returned no columns.</div>
          ) : (
            <table className="results-table">
              <thead>
                <tr>
                  {result.columns.map((col, idx) => (
                    <th key={`${col}-${idx}`}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.length === 0 ? (
                  <tr>
                    <td colSpan={result.columns.length} className="results-no-rows">
                      0 rows matched your query.
                    </td>
                  </tr>
                ) : (
                  result.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>
                          {cell === null || cell === undefined
                            ? 'NULL'
                            : typeof cell === 'number' && !Number.isInteger(cell)
                            ? Number(cell.toFixed(2))
                            : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
