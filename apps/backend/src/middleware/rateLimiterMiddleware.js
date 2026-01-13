const rateLimit = require('express-rate-limit');
const APIResponse = require('../utils/responseHandler');
const { logger } = require('../utils/errorHandling');
const { monitor } = require('../monitoring');

/**
 * Creates a rate limiter middleware with custom configuration
 * @param {Object} options Rate limiter configuration options
 * @returns {Function} Express middleware
 */
const createRateLimiter = (options) => {
  const config = {
    windowMs: options.windowMs || 15 * 60 * 1000, // Default 15 minutes
    max: options.max || 100, // Default limit each IP to 100 requests per windowMs
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
    skipFailedRequests: options.skipFailedRequests || false,
    keyGenerator: (req) => {
      // Use user ID if available, otherwise fall back to IP
      return req.user?.id || req.ip;
    },
    handler: (req, res) => {
      // Record rate limit violation
      monitor.recordError();

      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        userId: req.user?.id,
        path: req.path,
        method: req.method,
      });

      res.status(429).json(
        new APIResponse(
          'error',
          options.message || 'Too many requests, please try again later.',
          {
            retryAfter: res.getHeader('Retry-After'),
            limit: res.getHeader('RateLimit-Limit'),
            remaining: res.getHeader('RateLimit-Remaining'),
          }
        )
      );
    },
    skip: (req) => {
      // Skip rate limiting for whitelisted IPs or admin users
      const whitelistedIPs = process.env.RATE_LIMIT_WHITELIST?.split(',') || [];
      if (whitelistedIPs.includes(req.ip)) return true;
      if (req.user?.userType === 'admin') return true;
      return false;
    },
    onLimitReached: (req, res, options) => {
      // Additional actions when limit is reached
      logger.error('Rate limit reached', {
        ip: req.ip,
        userId: req.user?.id,
        path: req.path,
        limit: options.max,
        windowMs: options.windowMs,
      });
    },
  };

  return rateLimit(config);
};

// Define different rate limiters for different routes
const limiter = {
  // Global rate limiter
  global: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
      status: 'error',
      message:
        'Too many requests from this IP, please try again after 15 minutes',
      data: null,
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      monitor.recordError();
      logger.warn('Global rate limit exceeded', {
        ip: req.ip,
        path: req.path,
      });
      res.status(429).json(
        new APIResponse(
          'error',
          'Too many requests from this IP, please try again after 15 minutes',
          {
            retryAfter: res.getHeader('Retry-After'),
            limit: res.getHeader('RateLimit-Limit'),
            remaining: res.getHeader('RateLimit-Remaining'),
          }
        )
      );
    },
  }),

  // Auth-specific rate limiter (for login/register endpoints)
  auth: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // limit each IP to 5 login attempts per hour
    message: {
      status: 'error',
      message: 'Too many login attempts, please try again after an hour',
      data: null,
    },
    handler: (req, res) => {
      monitor.recordError();
      logger.warn('Auth rate limit exceeded', {
        ip: req.ip,
        path: req.path,
      });
      res.status(429).json(
        new APIResponse(
          'error',
          'Too many login attempts, please try again after an hour',
          {
            retryAfter: res.getHeader('Retry-After'),
            limit: res.getHeader('RateLimit-Limit'),
            remaining: res.getHeader('RateLimit-Remaining'),
          }
        )
      );
    },
  }),

  // Video-specific rate limiter
  video: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50, // limit each IP to 10 video requests per hour
    message: {
      status: 'error',
      message: 'Video request limit exceeded, please try again after an hour',
      data: null,
    },
    handler: (req, res) => {
      monitor.recordError();
      logger.warn('Video rate limit exceeded', {
        ip: req.ip,
        path: req.path,
      });
      res.status(429).json(
        new APIResponse(
          'error',
          'Video request limit exceeded, please try again after an hour',
          {
            retryAfter: res.getHeader('Retry-After'),
            limit: res.getHeader('RateLimit-Limit'),
            remaining: res.getHeader('RateLimit-Remaining'),
          }
        )
      );
    },
  }),
};

module.exports = {
  limiter,
  createRateLimiter,
};
