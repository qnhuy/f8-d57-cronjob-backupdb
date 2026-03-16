const emailService = require('../services/email.service')

async function sendChangePasswordTask(payload) {
  await emailService.sendChangePasswordEmail(payload)
}

module.exports = sendChangePasswordTask
