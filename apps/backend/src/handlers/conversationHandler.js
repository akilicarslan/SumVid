const { PrismaClient } = require('@prisma/client');
const APIResponse = require('../utils/responseHandler');
const { logger } = require('../utils/errorHandling');

const prisma = new PrismaClient();

async function getUserConversationHistory(req, res) {
  const { userID } = req.body;
  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        userId: userID,
      },
      include: {
        messages: {
          orderBy: {
            timestamp: 'asc',
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.json(
      new APIResponse('success', 'Conversations retrieved', { conversations })
    );
  } catch (error) {
    logger.error('Error fetching conversations:', error);
    res
      .status(500)
      .json(
        new APIResponse(
          'error',
          'Failed to fetch conversations',
          null,
          error.message
        )
      );
  }
}

async function getOneConversation(req, res) {
  const { userID, conversationId } = req.body;

  if (!userID || !conversationId) {
    return res
      .status(400)
      .json(new APIResponse('error', 'UserID and conversationId are required'));
  }

  try {
    const conversation = await prisma.conversation.findFirst({
      where: {
        AND: [{ userId: userID }, { conversationUUID: conversationId }],
      },
      include: {
        messages: {
          orderBy: {
            timestamp: 'asc',
          },
        },
      },
    });

    if (!conversation) {
      return res
        .status(404)
        .json(new APIResponse('error', 'Conversation not found'));
    }

    res.json(
      new APIResponse('success', 'Conversation retrieved', { conversation })
    );
  } catch (error) {
    logger.error('Error fetching conversation:', error);
    res
      .status(500)
      .json(
        new APIResponse(
          'error',
          'Failed to fetch conversation',
          null,
          error.message
        )
      );
  }
}

module.exports = {
  getUserConversationHistory,
  getOneConversation,
};
