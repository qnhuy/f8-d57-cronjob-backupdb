const userModel = require('../models/user.model')

async function dailyReport() {
  const newUsers = await userModel.countNewUser()
  console.log(`New users: ${newUsers}`)
}

module.exports = dailyReport
