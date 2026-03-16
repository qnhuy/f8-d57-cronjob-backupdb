const crypto = require('crypto')
const { base64Encode } = require('./transcoder')

class JWT {
  sign(payload, secret) {
    const encodedHeader = base64Encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const encodedPayload = base64Encode(JSON.stringify(payload))

    const hmac = crypto.createHmac('sha256', secret)
    hmac.update(`${encodedHeader}.${encodedPayload}`)

    const signature = hmac.digest('base64url')
    const token = `${encodedHeader}.${encodedPayload}.${signature}`

    return token
  }
}

module.exports = new JWT()
