require('dotenv').config();

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET,
  database: {
    url: process.env.NEON_DATABASE_URL,
  },
  google: {
    projectId: process.env.GOOGLE_PROJECT_ID,
    storageBucket: process.env.GOOGLE_STORAGE_BUCKET,
  },
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};
