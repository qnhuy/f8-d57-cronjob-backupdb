module.exports = {
  // Server
  DEFAULT_PORT: process.env.PORT || 3000,

  // Pagination
  DEFAULT_PAGE_SIZE: 20,

  // Authentication
  BCRYPT_SALT_ROUNDS: 10,

  TOKEN: {
    EXPIRES: 2 * 60 * 60 * 1000, // 2 hours
    REFRESH_EXPIRES: 7 * 24 * 60 * 60 * 1000, // 7 days
  },

  // Database
  DB: {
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

  QUEUE_STATUS: {
    PENDING: 'pending',
    PROGRESSING: 'progressing',
    COMPLETED: 'completed',
    FAILED: 'failed',
  },
}
