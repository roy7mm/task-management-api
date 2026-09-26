const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const config = require('../config/env');

// Ensure database directory exists if a file path is specified
const dbFilePath = path.isAbsolute(config.dbPath)
  ? config.dbPath
  : path.resolve(__dirname, '../../', config.dbPath);

const dbDir = path.dirname(dbFilePath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

let dbInstance = null;

/**
 * Returns the SQLite database instance and configures PRAGMA settings.
 */
function getDatabase() {
  if (!dbInstance) {
    dbInstance = new sqlite3.Database(dbFilePath, (err) => {
      if (err) {
        console.error('Failed to connect to SQLite database:', err.message);
      } else {
        if (config.nodeEnv !== 'test') {
          console.log(`Connected to SQLite database at: ${dbFilePath}`);
        }
      }
    });

    // Enable SQLite foreign key constraints
    dbInstance.run('PRAGMA foreign_keys = ON;', (err) => {
      if (err) {
        console.error('Error enabling foreign keys:', err.message);
      }
    });
  }

  return dbInstance;
}

/**
 * Executes a SQL query that doesn't return rows (INSERT, UPDATE, DELETE).
 * Returns a promise resolving to { lastID, changes }.
 */
function run(sql, params = []) {
  const db = getDatabase();
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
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
function get(sql, params = []) {
  const db = getDatabase();
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

/**
 * Executes a SQL query and returns all matching rows.
 */
function all(sql, params = []) {
  const db = getDatabase();
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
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
function close() {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      dbInstance.close((err) => {
        if (err) {
          reject(err);
        } else {
          dbInstance = null;
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  getDatabase,
  run,
  get,
  all,
  close
};
