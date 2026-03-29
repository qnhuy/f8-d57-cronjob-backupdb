const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const userModel = require('../models/user.model')
const { authSecret, verifyEmailSecret } = require('../configs/jwt')
const { BCRYPT_SALT_ROUNDS, TOKEN } = require('../configs/constants')
const { createRandomString } = require('../utils/string')

class AuthService {
  async getTokenInfo(userId) {
    const accessToken = jwt.sign({ sub: userId }, authSecret, {
      expiresIn: TOKEN.EXPIRES,
    })
    const refreshToken = createRandomString()
    const refreshExpires = new Date(Date.now() + TOKEN.REFRESH_EXPIRES * 1000)
    await userModel.updateRefreshToken(userId, refreshToken, refreshExpires)

    return {
      access_token: accessToken,
      access_token_expires: TOKEN.EXPIRES,
      refresh_token: refreshToken,
      refresh_token_expires: TOKEN.REFRESH_EXPIRES,
    }
  }

  createToken(payload, options) {
    return jwt.sign(payload, verifyEmailSecret, options)
  }

  verifyToken(token, options = {}) {
    return jwt.verify(token, authSecret, options)
  }

  verifyEmailToken(token, options) {
    return jwt.verify(token, verifyEmailSecret, options)
  }

  async hashPassword(password) {
    return await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)
  }

  async comparePassword(data, encrypted) {
    return await bcrypt.compare(data, encrypted)
  }
}

module.exports = new AuthService()
