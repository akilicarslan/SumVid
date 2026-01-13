const { isValidEmail, isValidPassword } = require('../helpers/validators');
const { ERROR_MESSAGES } = require('../constants/messages');

const validateRegistration = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required',
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      error: ERROR_MESSAGES.INVALID_EMAIL_FORMAT,
    });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({
      error: ERROR_MESSAGES.INVALID_PASSWORD,
    });
  }

  next();
};

const validateVideo = (req, res, next) => {
  const { youtubeUrl } = req.body;

  if (!youtubeUrl) {
    return res.status(400).json({
      error: 'YouTube URL is required',
    });
  }

  // Validate YouTube URL format
  const youtubeUrlPattern =
    /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
  if (!youtubeUrlPattern.test(youtubeUrl)) {
    return res.status(400).json({
      error: 'Invalid YouTube URL format',
    });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateVideo,
};
