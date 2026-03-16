const { ERROR_MESSAGES, HTTP_CODE } = require('../configs/constants')
const conversationModel = require('../models/conversation.model')
const messageModel = require('../models/message.model')
const userModel = require('../models/user.model')
const conversationService = require('../services/conversation.service')

class ConversationController {
  async create(req, res) {
    const { name, type, participant_ids } = req.body
    const { user } = req
    if (!name || !type || !participant_ids || participant_ids.length === 0) {
      return res.error(
        'Missing required field(s) (name, type, participant_ids)',
        HTTP_CODE.UNPROCESSABLE_ENTITY,
      )
    }

    if (!['group', 'direct'].includes(type)) {
      return res.error(
        'Invalid: Type must be "group" or "direct"',
        HTTP_CODE.UNPROCESSABLE_ENTITY,
      )
    }

    if (typeof participant_ids === 'string') {
      return res.error(
        'Invalid: participant_ids must be an array',
        HTTP_CODE.UNPROCESSABLE_ENTITY,
      )
    }

    const insertId = await conversationModel.create(
      name,
      type,
      participant_ids,
      user.id,
    )

    const newConversation = {
      id: insertId,
      name,
      type,
      createdBy: user.id,
      createAt: new Date().toISOString(),
    }

    res.success(newConversation, null, HTTP_CODE.CREATED)
  }

  async getUserConversations(req, res) {
    const { page, limit } = req.query
    const { user } = req
    const result = await conversationService.paginate(
      page,
      limit,
      conversationModel.findUserConversations,
      conversationModel.countUserConversations,
      { user_id: user.id },
    )

    res.success(result)
  }

  async addNewUser(req, res) {
    const conversationId = req.params.id
    const { user_id } = req.body
    if (!user_id) {
      return res.error(
        'Missing required field(s): user_id',
        HTTP_CODE.UNPROCESSABLE_ENTITY,
      )
    }

    const conversation = await conversationModel.findOne(conversationId)
    if (!conversation) {
      return res.error('Conversation not found', HTTP_CODE.NOT_FOUND)
    }

    if (conversation.type !== 'group') {
      return res.error(
        'Cannot add participants to a direct conversation',
        HTTP_CODE.BAD_REQUEST,
      )
    }

    const user = await userModel.findOne(user_id)
    if (!user) {
      return res.error('User not found', HTTP_CODE.BAD_REQUEST)
    }

    const isAlreadyMember = await conversationModel.isUserMember(
      conversationId,
      user_id,
    )
    if (isAlreadyMember) {
      return res.error('User already in conversation', HTTP_CODE.CONFLICT)
    }

    await conversationModel.addNewUser(conversationId, user_id)

    res.success(
      { user_id, joined_at: new Date().toISOString() },
      null,
      HTTP_CODE.CREATED,
    )
  }

  async sendMessage(req, res) {
    const content = String(req.body.content).trim()
    if (!content) {
      return res.error(
        'Missing required field(s): content',
        HTTP_CODE.UNPROCESSABLE_ENTITY,
      )
    }

    const conversationId = req.params.id
    const { user } = req

    const isMember = await conversationModel.isUserMember(
      conversationId,
      user.id,
    )
    if (!isMember) {
      return res.error('Forbidden', HTTP_CODE.FORBIDDEN)
    }

    const insertId = await messageModel.create(
      conversationId,
      user.id,
      String(content),
    )
    res.success(
      {
        id: insertId,
        conversation_id: conversationId,
        sender_id: user.id,
        content,
        created_at: new Date().toISOString(),
      },
      null,
      HTTP_CODE.CREATED,
    )
  }

  async getConversationMessages(req, res) {
    const conversationId = req.params.id
    const { page, limit } = req.query
    const { user } = req

    const isMember = await conversationModel.isUserMember(
      conversationId,
      user.id,
    )
    if (!isMember) {
      return res.error(ERROR_MESSAGES.FORBIDDEN, HTTP_CODE.FORBIDDEN)
    }

    const result = await conversationService.paginate(
      page,
      limit,
      messageModel.findAll,
      messageModel.count,
      { conversation_id: conversationId },
    )
    res.success(result)
  }
}

module.exports = new ConversationController()
