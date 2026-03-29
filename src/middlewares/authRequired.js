const userModel = require('../models/user.model')
const revokedTokenModel = require('../models/revokedToken.model')
const authService = require('../services/auth.service')
const { HTTP_CODE, ERR_MSG } = require('../configs/constants')

async function authRequired(req, res, next) {
  try {
    const accessToken = req.headers.authorization?.replace('Bearer', '').trim()
    if (!accessToken) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    const tokenExisted = await revokedTokenModel.checkExist(accessToken)
    if (tokenExisted) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    authService.verifyToken(accessToken)

    const currentUser = await userModel.findOne(payload.sub)
    if (!currentUser) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    currentUser.is_verified = !!currentUser.email_verified_at
    req.user = currentUser
    req.token = accessToken
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.error('Token expired', HTTP_CODE.UNAUTHORIZED)
    } else if (err.name === 'JsonWebTokenError') {
      return res.error('Invalid token', HTTP_CODE.UNAUTHORIZED)
    }

    return res.error('Invalid token or Unauthorized', HTTP_CODE.UNAUTHORIZED)
  }
}

module.exports = authRequired
