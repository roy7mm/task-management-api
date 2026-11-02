const path = require('path');
const fs = require('fs');
const config = require('../config/env');

let dbType = config.databaseUrl ? 'postgres' : 'sqlite';
let sqliteInstance = null;
let pgPoolInstance = null;

// Initialize PostgreSQL pool if DATABASE_URL is set
if (dbType === 'postgres') {
  const { Pool } = require('pg');
  const isSslRequired = !config.databaseUrl.includes('localhost') && !config.databaseUrl.includes('127.0.0.1');

  pgPoolInstance = new Pool({
    connectionString: config.databaseUrl,
    ssl: isSslRequired ? { rejectUnauthorized: false } : false
  });

  if (config.nodeEnv !== 'test') {
    console.log('Database Mode: PostgreSQL (DATABASE_URL detected)');
  }
} else {
  // Ensure database directory exists for SQLite
  const dbFilePath = path.isAbsolute(config.dbPath)
    ? config.dbPath
    : path.resolve(__dirname, '../../', config.dbPath);

  const dbDir = path.dirname(dbFilePath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const sqlite3 = require('sqlite3').verbose();
  sqliteInstance = new sqlite3.Database(dbFilePath, (err) => {
    if (err) {
      console.error('Failed to connect to SQLite database:', err.message);
    } else {
      if (config.nodeEnv !== 'test') {
        console.log(`Database Mode: SQLite (${dbFilePath})`);
      }
    }
  });

  sqliteInstance.run('PRAGMA foreign_keys = ON;', (err) => {
    if (err) {
      console.error('Error enabling foreign keys:', err.message);
    }
  });
}

/**
 * Converts ? placeholders to $1, $2, $3 for PostgreSQL.
 */
function toPgSql(sql) {
  let index = 1;
  return sql.replace(/\?/g, () => `$${index++}`);
}

/**
 * Executes a SQL query that doesn't return rows (INSERT, UPDATE, DELETE).
 * Returns { lastID, changes }.
 */
async function run(sql, params = []) {
  if (dbType === 'postgres') {
    let pgSql = toPgSql(sql);
    const isInsert = /^\s*insert\s+into/i.test(sql);
    if (isInsert && !/returning/i.test(sql)) {
      pgSql += ' RETURNING id';
    }

    const res = await pgPoolInstance.query(pgSql, params);
    const lastID = res.rows && res.rows[0] && res.rows[0].id ? res.rows[0].id : null;
    return { lastID, changes: res.rowCount || 0 };
  }

  return new Promise((resolve, reject) => {
    sqliteInstance.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({ lastID: this.lastID, changes: this.changes });
      }
    });
  });
}

/**
 * Executes a SQL query and returns the first row.
 */
async function get(sql, params = []) {
  if (dbType === 'postgres') {
    const pgSql = toPgSql(sql);
    const res = await pgPoolInstance.query(pgSql, params);
    return res.rows[0] || null;
  }

  return new Promise((resolve, reject) => {
    sqliteInstance.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row || null);
      }
    });
  });
}

/**
 * Executes a SQL query and returns all matching rows.
 */
async function all(sql, params = []) {
  if (dbType === 'postgres') {
    const pgSql = toPgSql(sql);
    const res = await pgPoolInstance.query(pgSql, params);
    return res.rows || [];
  }

  return new Promise((resolve, reject) => {
    sqliteInstance.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
}

/**
 * Closes the database connection.
 */
async function close() {
  if (dbType === 'postgres' && pgPoolInstance) {
    await pgPoolInstance.end();
    pgPoolInstance = null;
    return;
  }

  if (sqliteInstance) {
    return new Promise((resolve, reject) => {
      sqliteInstance.close((err) => {
        if (err) {
          reject(err);
        } else {
          sqliteInstance = null;
          resolve();
        }
      });
    });
  }
}

function getDatabaseType() {
  return dbType;
}

module.exports = {
  run,
  get,
  all,
  close,
  getDatabaseType
};
