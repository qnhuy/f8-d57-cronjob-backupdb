const mysql = require('mysql2/promise')
const { DB } = require('./constants')

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  enableKeepAlive: true,
  maxIdle: DB.MAX_IDLE,
  idleTimeout: DB.IDLE_TIMEOUT_MS,
  connectionLimit: DB.CONNECTION_LIMIT,
})

module.exports = { pool }
