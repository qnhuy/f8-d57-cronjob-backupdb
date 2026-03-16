const { HTTP_CODE } = require('../configs/constants')

const responseFormat = (_, res, next) => {
  res.success = (data, message = null, status = HTTP_CODE.OK, rest = {}) => {
    res.status(status).json({
      status: 'success',
      data,
      message,
      ...rest,
    })
  }

  res.paginate = ({ rows, pagination }) => {
    res.success(rows, null, HTTP_CODE.OK, { pagination })
  }

  res.error = (message, status = HTTP_CODE.SERVER_ERROR, error = null) => {
    res.status(status).json({
      status: 'error',
      message,
      error,
    })
  }

  next()
}

module.exports = responseFormat
