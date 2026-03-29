const exceptionHandler = (err, _, res, __) => {
  res.error(err.message || 'Internal server error', 500, err)
}

module.exports = exceptionHandler
