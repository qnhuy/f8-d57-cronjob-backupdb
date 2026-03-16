const exceptionHandler = (err, _, res, __) => {
  res.error(err.message, 500, err)
}

module.exports = exceptionHandler
