const authController = require('../controllers/auth.controller')
const authRequired = require('../middlewares/authRequired')

const router = require('express').Router()

router.post('/register', authController.register)
router.post('/login', authController.login)
router.post('/refresh-token', authController.refreshToken)
router.post('/logout', authRequired, authController.logout)
router.get('/me', authRequired, authController.getCurrentUser)
router.post('/verify-email', authController.verifyEmail)
router.post(
  '/resend-verify-email',
  authRequired,
  authController.resendVerifyEmail,
)
router.post('/change-password', authRequired, authController.changePassword)

module.exports = router
