const revokedTokenModel = require("../models/revokedToken.model")

async function cleanupExpiredTokens() {
    await revokedTokenModel.cleanOldTokens()
}

module.exports = cleanupExpiredTokens
