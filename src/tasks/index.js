const fs = require('fs')

const postfix = '.task.js'

const tasksName = fs
  .readdirSync('./src/tasks')
  .filter((filename) => filename.endsWith(postfix))

const tasksMap = tasksName.reduce((tasks, filename) => {
  return {
    ...tasks,
    [filename.replace(postfix, '')]: require(`./${filename}`),
  }
}, {})

module.exports = tasksMap
