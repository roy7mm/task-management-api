const db = require('../database/connection');

/**
 * Format SQLite task row to conform with API specifications (completed as boolean).
 * @param {Object|null} row
 * @returns {Object|null}
 */
function formatTask(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description !== null && row.description !== undefined ? row.description : null,
    completed: Boolean(row.completed),
    user_id: row.user_id,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

class TaskModel {
  /**
   * Find all tasks belonging to a specific user.
   * @param {number} userId
   * @returns {Promise<Array>}
   */
  static async findAllByUserId(userId) {
    const sql = `
      SELECT id, title, description, completed, user_id, created_at, updated_at
      FROM tasks
      WHERE user_id = ?
      ORDER BY created_at DESC, id DESC
    `;
    const rows = await db.all(sql, [userId]);
    return rows.map(formatTask);
  }

  /**
   * Find a specific task by its ID and owner's user ID.
   * @param {number} id
   * @param {number} userId
   * @returns {Promise<Object|null>}
   */
  static async findByIdAndUserId(id, userId) {
    const sql = `
      SELECT id, title, description, completed, user_id, created_at, updated_at
      FROM tasks
      WHERE id = ? AND user_id = ?
    `;
    const row = await db.get(sql, [id, userId]);
    return formatTask(row);
  }

  /**
   * Create a new task for a user.
   * @param {Object} taskData
   * @param {string} taskData.title
   * @param {string} [taskData.description]
   * @param {boolean} [taskData.completed]
   * @param {number} taskData.userId
   * @returns {Promise<Object>}
   */
  static async create({ title, description = null, completed = false, userId }) {
    const completedInt = completed ? 1 : 0;
    const desc = description !== undefined ? description : null;

    const sql = `
      INSERT INTO tasks (title, description, completed, user_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;
    const result = await db.run(sql, [title.trim(), desc, completedInt, userId]);
    return await this.findByIdAndUserId(result.lastID, userId);
  }

  /**
   * Update an existing task belonging to a user.
   * @param {number} id
   * @param {number} userId
   * @param {Object} updateData
   * @param {string} [updateData.title]
   * @param {string} [updateData.description]
   * @param {boolean} [updateData.completed]
   * @returns {Promise<Object|null>}
   */
  static async update(id, userId, { title, description, completed }) {
    // Check if task exists first
    const existing = await this.findByIdAndUserId(id, userId);
    if (!existing) {
      return null;
    }

    const updates = [];
    const params = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title.trim());
    }

    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }

    if (completed !== undefined) {
      updates.push('completed = ?');
      params.push(completed ? 1 : 0);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');

    params.push(id, userId);

    const sql = `
      UPDATE tasks
      SET ${updates.join(', ')}
      WHERE id = ? AND user_id = ?
    `;

    await db.run(sql, params);
    return await this.findByIdAndUserId(id, userId);
  }

  /**
   * Delete a task belonging to a user.
   * @param {number} id
   * @param {number} userId
   * @returns {Promise<boolean>}
   */
  static async delete(id, userId) {
    const sql = `
      DELETE FROM tasks
      WHERE id = ? AND user_id = ?
    `;
    const result = await db.run(sql, [id, userId]);
    return result.changes > 0;
  }
}

module.exports = TaskModel;
