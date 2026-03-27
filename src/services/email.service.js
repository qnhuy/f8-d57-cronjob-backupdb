const transporter = require('../configs/nodemailer')
const authService = require('./auth.service')
const { TOKEN } = require('../configs/constants')
const { getCurrentDateTime } = require('../utils/dateFormatter')

class EmailService {
  async sendVerifyEmail(user) {
    const verifyToken = authService.createToken({
      sub: user.id,
      exp: Math.floor(Date.now() / 1000) + TOKEN.EXPIRES / 1000,
    })

    const info = await transporter.sendMail({
      from: '<ngquanghuy.work@gmail.com>',
      to: user.email,
      subject: 'Email Verification',
      html: `<b><a href="http://localhost:5173/verify-email?token=${verifyToken}">Click here</a> to verify!</b>`,
    })
    return info
  }

  async sendChangePasswordEmail(user) {
    const info = await transporter.sendMail({
      from: '<ngquanghuy.work@gmail.com>',
      to: user.email,
      subject: 'Change Password Notification',
      html: `<b>Your password just has been changed at ${getCurrentDateTime()}!</b>`,
    })
    return info
  }
}

module.exports = new EmailService()
