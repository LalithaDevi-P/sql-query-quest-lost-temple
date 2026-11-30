import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { SCHEMA_SQL, SEED_SQL } from '../data/seedData';

let sqlModulePromise = null;
let dbInstance = null;

async function loadSqlModule() {
  if (!sqlModulePromise) {
    sqlModulePromise = initSqlJs({
      locateFile: () => wasmUrl,
    });
  }
  return sqlModulePromise;
}

/**
 * Initializes (or returns existing) in-browser SQLite database seeded with
 * explorers and treasures tables.
 */
export async function initDatabase() {
  if (dbInstance) return dbInstance;
  const SQL = await loadSqlModule();
  const db = new SQL.Database();
  db.run(SCHEMA_SQL);
  db.run(SEED_SQL);
  dbInstance = db;
  return dbInstance;
}

/**
 * Executes a validated read-only SQL query and returns structured columns & rows.
 */
export async function executeReadOnlyQuery(sql) {
  const db = await initDatabase();
  const results = db.exec(sql);
  if (!results || results.length === 0) {
    return {
      columns: [],
      rows: [],
    };
  }
  const first = results[0];
  return {
    columns: first.columns || [],
    rows: first.values || [],
  };
}
