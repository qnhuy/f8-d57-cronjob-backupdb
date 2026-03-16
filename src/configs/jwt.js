const jwt = {
  authSecret: process.env.JWT_AUTH_SECRET,
  verifyEmailSecret: process.env.JWT_EMAIL_VERIFY_SECRET,
}

module.exports = jwt
