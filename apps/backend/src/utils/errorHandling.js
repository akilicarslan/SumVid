const winston = require('winston');
const config = require('../config');
const { ERROR_MESSAGES } = require('../constants/messages');
const APIResponse = require('./responseHandler');

// Create Winston logger
const logger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Add console logging in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss',
        }),
        winston.format.printf((info) => {
          const metadata = Object.assign({}, info);
          delete metadata.level;
          delete metadata.message;
          delete metadata.timestamp;

          let metaStr = Object.keys(metadata).length
            ? '\n' + JSON.stringify(metadata, null, 2)
            : '';

          return `${info.timestamp} [${info.level}]: ${info.message}${metaStr}`;
        })
      ),
    })
  );
}

// Error Tracking Class
class ErrorTracker {
  static track(error, req = null) {
    const errorData = {
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      type: error.name,
    };

    if (req) {
      errorData.request = {
        method: req.method,
        url: req.originalUrl,
        headers: req.headers,
        body: req.body,
      };
    }

    logger.error('Application Error', errorData);
  }

  static async handleAsync(promise) {
    try {
      return await promise;
    } catch (error) {
      ErrorTracker.track(error);
      throw error;
    }
  }
}

// Web API Logger Middleware
function webAPILogger(req, res, next) {
  // Add request logging at the start
  logger.info('Incoming Request', {
    ip: req.ip,
    method: req.method,
    url: req.originalUrl,
    userId: req.user?.id || 'anonymous',
  });

  const start = Date.now();

  // Override res.json to capture response body in development
  if (process.env.NODE_ENV !== 'production') {
    const originalJson = res.json;
    res.json = function (body) {
      res.locals.responseBody = body;
      return originalJson.call(this, body);
    };
  }

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      ip: req.ip,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?.id || 'anonymous',
    };

    // Add response body in development
    if (process.env.NODE_ENV !== 'production' && res.locals.responseBody) {
      logData.responseBody = res.locals.responseBody;
    }

    // Log based on status code
    if (res.statusCode >= 400) {
      logger.error('API Error Response', logData);
    } else {
      logger.info('API Success Response', logData);
    }
  });

  next();
}

// Error Handler Middleware
function errorHandler(err, req, res, _next) {
  ErrorTracker.track(err, req);

  // Prisma error handling
  if (err.name === 'PrismaClientKnownRequestError') {
    return res
      .status(400)
      .json(
        new APIResponse(
          'error',
          ERROR_MESSAGES.DATABASE_ERROR,
          null,
          err.message
        )
      );
  }

  // JWT error handling
  if (err.name === 'JsonWebTokenError') {
    return res
      .status(401)
      .json(
        new APIResponse(
          'error',
          ERROR_MESSAGES.INVALID_TOKEN,
          null,
          err.message
        )
      );
  }

  // Multer error handling
  if (err.name === 'MulterError') {
    return res
      .status(400)
      .json(new APIResponse('error', 'File upload error', null, err.message));
  }

  // Default error
  res
    .status(500)
    .json(new APIResponse('error', 'Internal server error', null, err.message));
}

module.exports = {
  logger,
  ErrorTracker,
  webAPILogger,
  errorHandler,
};
