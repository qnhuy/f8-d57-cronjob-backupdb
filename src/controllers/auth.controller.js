const { format } = require('date-fns')
const { ERR_MSG, HTTP_CODE } = require('../configs/constants')
const revokedTokenModel = require('../models/revokedToken.model')
const userModel = require('../models/user.model')
const authService = require('../services/auth.service')
const queueService = require('../services/queue.service')

class AuthController {
  async register(req, res) {
    const { email, password } = req.body
    const user = await userModel.findByEmail(email)
    if (user) {
      return res.error('Email already registered', HTTP_CODE.CONFLICT)
    }

    const hashedPassword = await authService.hashPassword(password)
    const userId = await userModel.create(email, hashedPassword)
    const tokenInfo = await authService.getTokenInfo(userId)

    const newUser = { id: userId, email }
    queueService.push({ type: 'sendVerifyEmail', payload: newUser })

    res.success({ id: userId, email }, null, HTTP_CODE.CREATED, tokenInfo)
  }

  async login(req, res) {
    const { email, password } = req.body

    const user = await userModel.findByEmail(email)
    if (!user) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    const isValid = await authService.comparePassword(password, user.password)
    if (!isValid) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    const tokenInfo = await authService.getTokenInfo(user.id)
    res.success(user, null, HTTP_CODE.OK, tokenInfo)
  }

  async refreshToken(req, res) {
    const oldToken = req.body.refresh_token
    if (!oldToken) {
      return res.error('Refresh token is required', HTTP_CODE.BAD_REQUEST)
    }

    const user = await userModel.findByRefreshToken(oldToken)
    if (!user) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    const tokenInfo = await authService.getTokenInfo(user.id)
    res.success(tokenInfo)
  }

  async logout(req, res) {
    const { token } = req
    if (!token) {
      return res.error(ERR_MSG.UNAUTHORIZED, HTTP_CODE.UNAUTHORIZED)
    }

    const payload = authService.verifyToken(token)
    const expiredAt = format(payload.exp, 'yyyy-MM-dd HH:mm:ss')
    await revokedTokenModel.create(token, expiredAt)
    res.success(token)
  }

  getCurrentUser(req, res) {
    res.success(req.user)
  }

  async verifyEmail(req, res) {
    const { token } = req.body

    try {
      const payload = authService.verifyEmailToken(token)
      if (payload.exp <= Date.now() / 1000) {
        return res.error('Token expires')
      }

      const userId = payload.sub
      const user = await userModel.findOne(userId)
      if (user.email_verified_at) {
        return res.error('Email is already verified', HTTP_CODE.FORBIDDEN)
      }

      await userModel.verifyEmail(userId)

      res.success(null, 'Email verify successfully')
    } catch (error) {
      return res.error('Invalid or expired token', HTTP_CODE.BAD_REQUEST)
    }
  }

  async resendVerifyEmail(req, res) {
    const { user } = req
    if (user.email_verified_at) {
      return res.error('Email is already verified', HTTP_CODE.FORBIDDEN)
    }

    queueService.push({
      type: 'sendVerifyEmail',
      payload: { id: user.id, email: user.email },
    })
    res.success(null, 'Verification email has been sent')
  }

  async changePassword(req, res) {
    console.log(req.user)
    const {
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    } = req.body
    const { user } = req

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.error(
        'Missing required field(s) (old_password, new_password, confirm_password)',
        HTTP_CODE.BAD_REQUEST,
      )
    }

    if (newPassword !== confirmPassword) {
      return res.error(
        "New password and confirm password don't match",
        HTTP_CODE.BAD_REQUEST,
      )
    }

    const { password: currentPassword } = await userModel.findPasswordById(
      user.id,
    )
    const isValid = await authService.comparePassword(
      oldPassword,
      currentPassword,
    )
    if (!isValid) {
      return res.error('Old password is incorrect', HTTP_CODE.BAD_REQUEST)
    }

    const isSamePassword = await authService.comparePassword(
      newPassword,
      currentPassword,
    )
    if (isSamePassword) {
      return res.error(
        'New password must be different from old password',
        HTTP_CODE.BAD_REQUEST,
      )
    }

    const encryptedPassword = await authService.hashPassword(newPassword)
    await userModel.updatePassword(user.id, encryptedPassword)

    queueService.push({ type: 'sendChangePasswordEmail', payload: user })
    res.success(null, 'Password changed successfully')
  }
}

module.exports = new AuthController()
