module.exports = {
  // Server
  DEFAULT_PORT: process.env.PORT || 3000,

  // Pagination
  DEFAULT_PAGE_SIZE: 20,

  // Authentication
  BCRYPT_SALT_ROUNDS: 10,

  TOKEN: {
    EXPIRES: 2 * 60 * 60, // 2 hours (seconds)
    REFRESH_EXPIRES: 7 * 24 * 60 * 60, // 7 days (seconds)
  },

  // Database
  DB: {
    HOST: process.env.DB_HOST,
    PORT: process.env.DB_PORT,
    USER: process.env.DB_USER,
    PASS: process.env.DB_PASS,
    NAME: process.env.DB_NAME,
    CONNECTION_LIMIT: 10,
    MAX_IDLE: 10,
    IDLE_TIMEOUT_MS: 60000,
  },

  // Error Messages
  ERR_MSG: {
    UNAUTHORIZED: 'Unauthorized',
    NOT_FOUND: 'Not found',
    FORBIDDEN: 'Forbidden',
    INVALID_JSON: 'Invalid JSON format',
    DATABASE_ERROR: 'Database operation failed',
  },

  // HTTP Status Codes
  HTTP_CODE: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    SERVER_ERROR: 500,
  },

  // Queue statuses
  QUEUE_STATUS: {
    PENDING: 'pending',
    PROGRESSING: 'progressing',
    COMPLETED: 'completed',
    FAILED: 'failed',
  },

  // Google api
  GOOGLE: {
    CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
  },

  // Email
  EMAIL: {
    FROM: process.env.MAIL_FROM || 'noreply@example.com',
  },
}
