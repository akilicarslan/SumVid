const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { ERROR_MESSAGES } = require('../constants/messages');
const APIResponse = require('../utils/responseHandler');
const monitoring = require('../monitoring');
const { logger } = require('../utils/errorHandling');

const prisma = new PrismaClient();

async function authMiddleware(req, res, next) {
  try {
    monitoring.recordRequest();

    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res
        .status(401)
        .json(new APIResponse('error', ERROR_MESSAGES.USER_MUST_LOGIN));
    }

    const token = authHeader.replace('Bearer ', '');
    if (token === authHeader) {
      return res
        .status(401)
        .json(new APIResponse('error', ERROR_MESSAGES.INVALID_TOKEN_FORMAT));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        userType: true,
        isActive: true,
        isDeleted: true,
      },
    });

    if (!user) {
      return res
        .status(401)
        .json(new APIResponse('error', ERROR_MESSAGES.INVALID_TOKEN));
    }

    if (!user.isActive) {
      return res
        .status(401)
        .json(new APIResponse('error', ERROR_MESSAGES.USER_NOT_ACTIVE));
    }

    if (user.isDeleted) {
      return res
        .status(401)
        .json(new APIResponse('error', ERROR_MESSAGES.USER_DELETED));
    }

    req.user = user;
    next();
  } catch (error) {
    monitoring.recordError();
    logger.error('Auth middleware error:', error);

    return res
      .status(401)
      .json(
        new APIResponse(
          'error',
          ERROR_MESSAGES.INVALID_TOKEN,
          null,
          error.message
        )
      );
  }
}

module.exports = authMiddleware;
