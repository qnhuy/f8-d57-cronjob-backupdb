const { pool } = require('../configs/database')

class Queue {
  async findAllPending() {
    const [rows] = await pool.execute(
      `SELECT * FROM queues WHERE status = "pending"`,
    )
    return rows
  }
  async findOnePending() {
    const [rows] = await pool.execute(
      `SELECT * FROM queues WHERE status = "pending" LIMIT 1`,
    )
    return rows[0]
  }

  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM queues')
    return rows[0].total
  }

  async findOne(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, email_verified_at FROM queues WHERE id = ?',
      [id],
    )
    return rows[0]
  }

  async create(type, payload) {
    const [{ insertId }] = await pool.execute(
      'INSERT INTO queues (type, payload) VALUES (?, ?)',
      [type, payload],
    )
    return insertId
  }

  async updateStatus(id, status) {
    const [{ affectedRows }] = await pool.execute(
      'UPDATE queues SET status = ? WHERE id = ?',
      [status, id],
    )
    return affectedRows
  }
}

module.exports = new Queue()
