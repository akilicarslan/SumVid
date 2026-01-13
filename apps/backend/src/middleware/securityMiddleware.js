const helmet = require('helmet');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const securityMiddleware = [
  // Basic security headers
  helmet(),

  // Prevent HTTP Parameter Pollution
  hpp(),

  // Sanitize user input
  mongoSanitize(),

  // Prevent XSS attacks
  xss(),

  // Custom security headers
  (req, res, next) => {
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  },
];

module.exports = securityMiddleware;
