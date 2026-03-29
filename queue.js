require('dotenv').config()
require('./src/configs/database')
const queueModel = require('./src/models/queue.model')
const sleep = require('./src/utils/sleep')
const { QUEUE_STATUS } = require('./src/configs/constants')
const tasks = require('./src/tasks')

async function run() {
  while (true) {
    const pendingJob = await queueModel.findOnePending()
    if (pendingJob) {
      const type = pendingJob.type
      const payload = JSON.parse(pendingJob.payload)

      try {
        await queueModel.updateStatus(pendingJob.id, QUEUE_STATUS.PROGRESSING)

        const taskHandler = tasks[type]
        if (!taskHandler) {
          throw new Error()
        }
        await taskHandler(payload)

        await queueModel.updateStatus(pendingJob.id, QUEUE_STATUS.COMPLETED)
      } catch (error) {
        console.error(`Queue job ${pendingJob.id} failed:`, error)
        await queueModel.updateStatus(pendingJob.id, QUEUE_STATUS.FAILED)
      }
    }
    await sleep(3000)
  }
}

run()
