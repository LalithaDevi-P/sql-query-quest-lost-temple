const FORBIDDEN_KEYWORDS = [
  'DELETE',
  'UPDATE',
  'ALTER',
  'DROP',
  'TRUNCATE',
  'INSERT',
  'CREATE',
  'REPLACE',
  'ATTACH',
  'DETACH',
  'PRAGMA',
  'VACUUM',
  'REINDEX',
  'BEGIN',
  'COMMIT',
  'ROLLBACK',
  'SAVEPOINT',
  'RELEASE',
  'LOAD_EXTENSION',
];

/**
 * Removes SQL line comments (-- ...) and block comments (/* ... *\/)
 * while preserving string literals so validation cannot be bypassed with comments.
 */
function stripSqlComments(sql) {
  let result = '';
  let i = 0;
  let inSingle = false;
  let inDouble = false;

  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (!inSingle && !inDouble) {
      if (ch === '-' && next === '-') {
        while (i < sql.length && sql[i] !== '\n') i++;
        result += ' ';
        continue;
      }
      if (ch === '/' && next === '*') {
        i += 2;
        while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
        i += 2;
        result += ' ';
        continue;
      }
    }

    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      result += ch;
      i++;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      result += ch;
      i++;
      continue;
    }

    result += ch;
    i++;
  }
  return result;
}

/**
 * Replaces string literals with empty quotes so keyword/semicolon scanning
 * only inspects SQL syntax tokens.
 */
function maskStringLiterals(sql) {
  return sql.replace(/'(?:''|[^'])*'/g, "''").replace(/"(?:""|[^"])*"/g, '""');
}

/**
 * Validates that a query is a single, read-only SELECT statement ending with a semicolon (;).
 */
export function validateReadOnlySQL(rawSql) {
  if (!rawSql || !rawSql.trim()) {
    return { valid: false, error: 'Inscribe a SQL query before invoking the temple rune.' };
  }

  const cleaned = stripSqlComments(rawSql).trim();
  if (!cleaned) {
    return { valid: false, error: 'Your query contains only comments. Write a SELECT query.' };
  }

  const masked = maskStringLiterals(cleaned);

  // Enforce trailing semicolon (;) at the end of the SQL statement
  if (!/;\s*$/.test(masked)) {
    return {
      valid: false,
      error: 'Missing semicolon (;). Every SQL query must end with a semicolon (;).',
    };
  }

  // Reject multiple statements (any semicolon before the trailing semicolon)
  const trimmedNoTrailingSemi = masked.replace(/;+\s*$/, '');
  if (trimmedNoTrailingSemi.includes(';')) {
    return {
      valid: false,
      error: 'Multiple SQL statements are forbidden inside the temple. Execute one SELECT query at a time.',
    };
  }

  // Must start with SELECT
  if (!/^SELECT\b/i.test(trimmedNoTrailingSemi)) {
    return {
      valid: false,
      error: 'Only read-only SELECT queries are permitted in The Lost Temple.',
    };
  }

  // Check forbidden keywords
  for (const kw of FORBIDDEN_KEYWORDS) {
    const pattern = new RegExp(`\\b${kw}\\b`, 'i');
    if (pattern.test(trimmedNoTrailingSemi)) {
      return {
        valid: false,
        error: `Forbidden SQL operation detected (${kw}). Only read-only SELECT queries are allowed.`,
      };
    }
  }

  return { valid: true, sanitizedSql: cleaned };
}

function normalizeCell(val) {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') return val.trim();
  return val;
}

function cellsEqual(actual, expected) {
  const a = normalizeCell(actual);
  const b = normalizeCell(expected);

  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= 0.05;
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a.toLowerCase() === b.toLowerCase();
  }
  return a === b;
}

function rowsEqual(rowA, rowB) {
  if (rowA.length !== rowB.length) return false;
  for (let i = 0; i < rowA.length; i++) {
    if (!cellsEqual(rowA[i], rowB[i])) return false;
  }
  return true;
}

function canonicalRowKey(row) {
  return row
    .map((v) => {
      const n = normalizeCell(v);
      if (typeof n === 'number') return `N:${n.toFixed(2)}`;
      if (typeof n === 'string') return `S:${n.toLowerCase()}`;
      return `O:${String(n)}`;
    })
    .join('|');
}

/**
 * Compares the actual SQL.js query output against a challenge's expected result.
 */
export function evaluateChallengeResult(challenge, actualColumns, actualRows) {
  const expCols = challenge.expectedColumns;
  const expRows = challenge.expectedRows;

  // 1. Check column count
  if (actualColumns.length !== expCols.length) {
    return {
      passed: false,
      message: `Expected ${expCols.length} column${expCols.length > 1 ? 's' : ''} (${expCols.join(', ')}), but your query returned ${actualColumns.length}.`,
    };
  }

  // 2. Check column names (case-insensitive)
  if (challenge.requireColumnNames) {
    const normActual = actualColumns.map((c) => c.trim().toLowerCase());
    const normExpected = expCols.map((c) => c.trim().toLowerCase());
    for (let i = 0; i < normExpected.length; i++) {
      if (normActual[i] !== normExpected[i]) {
        return {
          passed: false,
          message: `Column #${i + 1} should be named "${expCols[i]}", but got "${actualColumns[i]}". Check your column selection or alias (AS).`,
        };
      }
    }
  }

  // 3. Check row count
  if (actualRows.length !== expRows.length) {
    return {
      passed: false,
      message: `Expected ${expRows.length} row${expRows.length !== 1 ? 's' : ''}, but your query returned ${actualRows.length}. Review your WHERE, GROUP BY, or HAVING conditions.`,
    };
  }

  // 4. Compare rows (ordered or unordered)
  if (challenge.requireOrder) {
    for (let i = 0; i < expRows.length; i++) {
      if (!rowsEqual(actualRows[i], expRows[i])) {
        return {
          passed: false,
          message:
            'The returned records or their sort order do not match the temple inscription. Double-check your ORDER BY clause and calculations.',
        };
      }
    }
  } else {
    const actualKeys = actualRows.map(canonicalRowKey).sort();
    const expectedKeys = expRows.map(canonicalRowKey).sort();
    for (let i = 0; i < expectedKeys.length; i++) {
      if (actualKeys[i] !== expectedKeys[i]) {
        return {
          passed: false,
          message:
            'The returned data does not match the expected temple records. Review your filtering or JOIN logic.',
        };
      }
    }
  }

  return {
    passed: true,
    message: `Gate ${challenge.id} resonance confirmed! Ancient seal unlocked.`,
  };
}
