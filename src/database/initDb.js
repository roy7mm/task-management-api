const db = require('./connection');

/**
 * Initializes database tables and indexes if they do not already exist.
 */
async function initDb() {
  // Create users table
  await db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create tasks table with foreign key reference to users
  await db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );
  `);

  // Create indexes for query performance
  await db.run(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
  `);

  await db.run(`
    CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks (user_id);
  `);
}

module.exports = initDb;
