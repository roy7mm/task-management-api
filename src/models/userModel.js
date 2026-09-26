const db = require('../database/connection');

class UserModel {
  /**
   * Find a user by their email address (includes password hash for authentication).
   * @param {string} email
   * @returns {Promise<Object|null>}
   */
  static async findByEmail(email) {
    const sql = `
      SELECT id, name, email, password, created_at
      FROM users
      WHERE LOWER(email) = LOWER(?)
    `;
    const user = await db.get(sql, [email.trim()]);
    return user || null;
  }

  /**
   * Find a user by their ID (excludes password).
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  static async findById(id) {
    const sql = `
      SELECT id, name, email, created_at
      FROM users
      WHERE id = ?
    `;
    const user = await db.get(sql, [id]);
    return user || null;
  }

  /**
   * Create a new user in the database.
   * @param {Object} userData
   * @param {string} userData.name
   * @param {string} userData.email
   * @param {string} userData.password - Hashed password
   * @returns {Promise<Object>} Created user object (without password)
   */
  static async create({ name, email, password }) {
    const sql = `
      INSERT INTO users (name, email, password)
      VALUES (?, ?, ?)
    `;
    const result = await db.run(sql, [name.trim(), email.trim().toLowerCase(), password]);
    return await this.findById(result.lastID);
  }
}

module.exports = UserModel;
