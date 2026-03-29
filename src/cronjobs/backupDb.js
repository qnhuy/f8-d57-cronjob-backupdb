const { format } = require('date-fns')
const { DB, EMAIL } = require('../configs/constants')
const driveService = require('../services/drive.service')
const emailService = require('../services/email.service')

async function backupDB() {
  try {
    driveService.cleanOldBackups()
    driveService.createBackupFile()
    await driveService.uploadBackupsToDrive()
    await emailService.sendEmail(
      'ngquanghuy.work@gmail.com',
      'Database has been backed up!',
      `<b>The database ${DB.NAME} has been backed up successfully 
    at ${format(new Date(), 'HH:mm:ss dd/MM/yyyy')}</b>`,
    )
  } catch (error) {
    console.error('Backup failed:', error)
    await emailService.sendEmail(EMAIL.FROM, 'Backup Failed', error.message)
  }
}

module.exports = backupDB
