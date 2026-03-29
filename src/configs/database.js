const mysql = require('mysql2/promise')
const { DB } = require('./constants')

const pool = mysql.createPool({
  host: DB.HOST,
  user: DB.USER,
  password: DB.PASS,
  database: DB.NAME,
  waitForConnections: true,
  enableKeepAlive: true,
  maxIdle: DB.MAX_IDLE,
  idleTimeout: DB.IDLE_TIMEOUT_MS,
  connectionLimit: DB.CONNECTION_LIMIT,
})

module.exports = { pool }
