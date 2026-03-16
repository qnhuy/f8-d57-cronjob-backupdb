const crypto = require('crypto')
const { authSecret } = require('../configs/jwt')
const userModel = require('../models/user.model')
const revokedTokenModel = require('../models/revokedToken.model')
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

    const [encodedHeader, encodedPayload, clientSignature] =
      accessToken?.split('.') ?? []
    if (!encodedHeader || !encodedPayload || !clientSignature) {
      return res.error('Invalid token', HTTP_CODE.UNAUTHORIZED)
    }

    const hmac = crypto.createHmac('sha256', authSecret)
    hmac.update(`${encodedHeader}.${encodedPayload}`)

    const signature = hmac.digest('base64url')
    if (signature !== clientSignature) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    const payload = JSON.parse(atob(encodedPayload))
    if (!payload.exp || payload.exp <= Date.now() / 1000) {
      return res.error('Token expired', HTTP_CODE.UNAUTHORIZED)
    }

    const currentUser = await userModel.findOne(payload.sub)
    if (!currentUser) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    currentUser.is_verified = !!currentUser.email_verified_at
    req.user = currentUser
    req.token = accessToken
    next()
  } catch (error) {
    return res.error('Invalid token or Unauthorized', HTTP_CODE.UNAUTHORIZED)
  }
}

module.exports = authRequired
