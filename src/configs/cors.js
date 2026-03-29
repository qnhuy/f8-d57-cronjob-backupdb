const corsOptions = {
  origin:
    process.env.CLIENT_URL || process.env.NODE_ENV === 'development'
      ? 'http://localhost:5173'
      : '',
  optionsSuccessStatus: 200,
}

module.exports = corsOptions
