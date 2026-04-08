const readline = require('node:readline')
const fs = require('fs')
const path = require('node:path')
const { spawn, execSync } = require('node:child_process')
const { google } = require('googleapis')
const { GOOGLE, DB } = require('../configs/constants')

const oauth2Client = new google.auth.OAuth2(
  GOOGLE.CLIENT_ID,
  GOOGLE.CLIENT_SECRET,
  'http://localhost:3000',
)
oauth2Client.setCredentials({ refresh_token: GOOGLE.REFRESH_TOKEN })
const drive = google.drive({ version: 'v3', auth: oauth2Client })

class DriveService {
  uploadToDriveByRclone() {
    execSync('rclone sync ./backup f8-d57:f8-d57-backupdb')
    console.log('Upload to google drive successfully')
  }

  cleanOldBackups() {
    const backupDir = path.join(process.cwd(), 'backup')
    const oneMonthAgo = new Date()
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)

    if (!fs.existsSync(backupDir)) {
      return
    }

    const files = fs.readdirSync(backupDir)
    let scannedCount = 0
    let deletedCount = 0
    let failedCount = 0

    files.forEach((fileName) => {
      if (!fileName.endsWith('.sql')) {
        return
      }

      scannedCount += 1
      const filePath = path.join(backupDir, fileName)

      try {
        const stat = fs.statSync(filePath)
        const createdAt = stat.birthtime

        if (stat.isFile() && createdAt < oneMonthAgo) {
          fs.unlinkSync(filePath)
          deletedCount += 1
          console.log(`Deleted old backup file: ${fileName}`)
        }
      } catch (error) {
        failedCount += 1
        console.error(`Cannot remove file ${fileName}: ${error.message}`)
      }
    })

    console.log(
      `Backup cleanup summary: scanned=${scannedCount}, deleted=${deletedCount}, failed=${failedCount}`,
    )
  }

  createBackupFile() {
    return new Promise((resolve, reject) => {
      const outputFile = `./backup/${DB.NAME}-${new Date().toISOString().split('T')[0]}.sql`
      const outputStream = fs.createWriteStream(outputFile)
      const mysqldump = spawn('mysqldump', [
        `-u${DB.USER}`,
        `-p${DB.PASS}`,
        `-P${DB.PORT}`,
        `${DB.NAME}`,
      ])
      mysqldump.stdout.pipe(outputStream)

      mysqldump.on('error', (error) => {
        outputStream.end()
        console.error(`mysqldump error: ${error.message}`)
        reject(error)
      })

      mysqldump.on('close', (code) => {
        outputStream.end()
        if (code === 0) {
          console.log(`Backup successfully: ${outputFile}`)
          resolve(outputFile)
        } else {
          fs.unlinkSync(outputFile)
          reject(new Error(`mysqldump exited with code ${code}`))
        }
      })
    })
  }

  async uploadBackupsToDrive() {
    const folderPath = './backup'
    const fileName = `${DB.NAME}-${new Date().toISOString().split('T')[0]}.sql`
    const filePath = folderPath + '/' + fileName

    if (!fs.existsSync(folderPath)) {
      throw new Error(`Backup file not found: ${folderPath}`)
    }

    try {
      await drive.files.create({
        requestBody: {
          name: fileName,
          parents: ['1iOJuSFfx6YZo7wC12VNJ4fGyuLOIIacd'],
          mimeType: 'text/plain',
        },
        media: {
          mimeType: 'text/plain',
          body: fs.createReadStream(filePath),
        },
      })
      console.log('Upload successfully: ', fileName)
    } catch (error) {
      if (error?.response?.data?.error === 'invalid_grant') {
        throw new Error(
          'Google OAuth refresh token is invalid or expired. Regenerate GOOGLE_REFRESH_TOKEN with getRefreshToken() and update .env.',
        )
      }
      throw error
    }
  }

  async getRefreshToken() {
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: ['https://www.googleapis.com/auth/drive.file'],
      prompt: 'consent', // QUAN TRỌNG: yêu cầu refresh token
    })

    console.log('Go to URL to authorize: ', authUrl)

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    })

    return new Promise((resolve) => {
      rl.question('Paste authorization code from URL: ', async (code) => {
        rl.close()
        const { tokens } = await oauth2Client.getToken(code)
        console.log('Refresh Token: ', tokens.refresh_token)
        console.log('Please save the refresh token above to .env')
        resolve(tokens)
      })
    })
  }
}

module.exports = new DriveService()
