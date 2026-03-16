const queueModel = require('../models/queue.model')

class QueueService {
  async push(job) {
    await queueModel.create(job.type, JSON.stringify(job.payload))
  }
}

module.exports = new QueueService()
