import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Terminal, ShieldAlert } from 'lucide-react';

export default function SQLEditor({ value, onChange, onRun, isRunning }) {
  const gutterRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const [blockedNotice, setBlockedNotice] = useState('');
  const lineCount = Math.max(6, value.split('\n').length);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const triggerBlockedNotice = (actionLabel) => {
    setBlockedNotice(`${actionLabel} is disabled in the SQL Inscription Tablet. Type your query manually.`);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      setBlockedNotice('');
    }, 2400);
  };

  const handleScroll = (e) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    const key = e.key.toLowerCase();
    const hasModifier = e.ctrlKey || e.metaKey;

    if (hasModifier && key === 'enter') {
      e.preventDefault();
      onRun();
      return;
    }

    // Block Ctrl/Cmd + C, V, X and Shift+Insert / Ctrl+Insert / Shift+Delete
    if (
      (hasModifier && (key === 'c' || key === 'v' || key === 'x')) ||
      (e.shiftKey && (e.key === 'Insert' || e.key === 'Delete')) ||
      (e.ctrlKey && e.key === 'Insert')
    ) {
      e.preventDefault();
      triggerBlockedNotice(
        key === 'v' || (e.shiftKey && e.key === 'Insert') ? 'Paste' : 'Copy / Cut'
      );
    }
  };

  const handleClipboardEvent = (e, label) => {
    e.preventDefault();
    triggerBlockedNotice(label);
  };

  return (
    <div
      className="sql-editor-shell"
      onCopy={(e) => handleClipboardEvent(e, 'Copy')}
      onCut={(e) => handleClipboardEvent(e, 'Cut')}
      onPaste={(e) => handleClipboardEvent(e, 'Paste')}
      onContextMenu={(e) => handleClipboardEvent(e, 'Right-click menu')}
    >
      <div className="sql-editor-bar">
        <div className="sql-editor-title">
          <Terminal size={14} />
          <span>SQL INSCRIPTION TABLET</span>
          <span className="sql-editor-shortcut">Ctrl + Enter to Run</span>
        </div>
        <button
          type="button"
          className="btn-ghost-xs"
          onClick={() => onChange('')}
          disabled={!value || isRunning}
        >
          <RotateCcw size={13} />
          <span>Clear</span>
        </button>
      </div>

      <div className="sql-editor-body">
        <div className="sql-line-gutter" ref={gutterRef} aria-hidden="true">
          {Array.from({ length: lineCount }, (_, idx) => (
            <span key={idx + 1}>{idx + 1}</span>
          ))}
        </div>
        <textarea
          className="sql-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onCopy={(e) => handleClipboardEvent(e, 'Copy')}
          onCut={(e) => handleClipboardEvent(e, 'Cut')}
          onPaste={(e) => handleClipboardEvent(e, 'Paste')}
          onDrop={(e) => handleClipboardEvent(e, 'Drag & drop')}
          onContextMenu={(e) => handleClipboardEvent(e, 'Right-click menu')}
          placeholder="SELECT ... FROM explorers;"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="SQL Query Editor"
        />
      </div>

      {blockedNotice && (
        <div className="sql-clipboard-alert" role="status">
          <ShieldAlert size={14} />
          <span>{blockedNotice}</span>
        </div>
      )}

      <div className="sql-editor-footer">
        <span className="sql-readonly-badge">NO COPY / PASTE · END QUERY WITH ;</span>
        <button
          type="button"
          className="btn-gold sql-run-btn"
          onClick={onRun}
          disabled={isRunning}
        >
          <Play size={15} fill="currentColor" />
          <span>{isRunning ? 'EXECUTING...' : 'Run Query'}</span>
        </button>
      </div>
    </div>
  );
}
