const { format } = require('date-fns')
const transporter = require('../configs/nodemailer')
const authService = require('./auth.service')
const { TOKEN, EMAIL } = require('../configs/constants')

class EmailService {
  async sendVerifyEmail(user) {
    const verifyToken = authService.createToken({
      sub: user.id,
      exp: Math.floor(Date.now() / 1000) + TOKEN.EXPIRES,
    })

    const info = await transporter.sendMail({
      from: EMAIL.FROM,
      to: user.email,
      subject: 'Email Verification',
      html: `<b><a href="http://localhost:5173/verify-email?token=${verifyToken}">Click here</a> to verify!</b>`,
    })
    return info
  }

  async sendChangePasswordEmail(user) {
    const info = await transporter.sendMail({
      from: EMAIL.FROM,
      to: user.email,
      subject: 'Change Password Notification',
      html: `<b>Your password just has been changed at ${format(new Date(), 'HH:mm:ss dd/MM/yyyy')}!</b>`,
    })
    return info
  }

  async sendEmail(to, subject, html) {
    const info = await transporter.sendMail({
      from: EMAIL.FROM,
      to,
      subject,
      html,
    })
    return info
  }
}

module.exports = new EmailService()
