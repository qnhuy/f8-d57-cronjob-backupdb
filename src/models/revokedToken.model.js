const { pool } = require('../configs/database')

class RevokedToken {
  async checkExist(token) {
    const [rows] = await pool.execute(
      'SELECT * FROM revoked_tokens WHERE token = ?',
      [token],
    )
    return rows?.length > 0
  }

  async create(token, expiredAt) {
    const [{ insertId }] = await pool.execute(
      'INSERT INTO revoked_tokens (token, expired_at) VALUES (?, ?)',
      [token, expiredAt],
    )
    return insertId
  }

  async cleanOldTokens() {
    const [{ affectedRows }] = await pool.execute(
      'DELETE FROM revoked_tokens WHERE expired_at <= NOW()',
    )
    console.log(`Cleanup completed: ${affectedRows} expired tokens removed`)
    return affectedRows
  }
}

module.exports = new RevokedToken()
