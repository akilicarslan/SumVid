const ERROR_MESSAGES = {
  HASHING_PASSWORD: 'Error hashing password',
  PARSING_JSON: 'Cannot parse JSON',
  INVALID_EMAIL_FORMAT: 'Invalid email format',
  INVALID_PASSWORD:
    'Password must be at least 8 characters long and contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
  USER_EXISTS: 'User is already registered',
  DATABASE_ERROR: 'Database error',
  CREATING_USER: 'Error creating user',
  INVALID_CREDENTIALS: 'Invalid email or password',
  GENERATING_TOKEN: 'Error generating token',
  USER_MUST_LOGIN: 'User must login first',
  INVALID_TOKEN_FORMAT: 'Invalid token format',
  INVALID_TOKEN: 'Invalid or expired token',
  USER_NOT_ACTIVE:
    'User is not active. Please check your email for activation.',
  USER_DELETED: 'User is deleted, you must sign up again',
};

const SUCCESS_MESSAGES = {
  USER_REGISTERED: 'User registered successfully',
};

module.exports = {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
