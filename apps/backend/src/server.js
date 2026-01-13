require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const { limiter } = require('./middleware/rateLimiterMiddleware');
const { validateVideo } = require('./middleware/validatorMiddleware');
const { performanceMonitor } = require('./monitoring');
const healthRoutes = require('./routes/health');
const { fetchVideo } = require('./handlers/manualVideoFetcher');
const { generateContent } = require('./handlers/aiVideoAnalyzer');
const swagger = require('./config/swagger');

const { logger, errorHandler, webAPILogger } = require('./utils/errorHandling');
const securityMiddleware = require('./middleware/securityMiddleware');
const {
  getUserConversationHistory,
  getOneConversation,
} = require('./handlers/conversationHandler');

const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

const app = express();

let server;

// Basic middleware
app.use(cors());
app.use(express.json());
app.use(securityMiddleware);
app.use(webAPILogger);
app.use(performanceMonitor);

// Rate limiting
app.use('/fetchVideo', limiter.video);
app.use('/processvideo', limiter.video);

// Swagger documentation
app.use('/api-docs', swagger.serve, swagger.setup);

// Health check
app.use('/health', healthRoutes);

// Basic route
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'SumVid Backend API',
  });
});

// Video routes
app.post('/fetchVideo', validateVideo, fetchVideo);
app.post('/processvideo', generateContent);
app.post('/getConversationHistory', getUserConversationHistory);
app.post('/getOneConversation', getOneConversation);

// Add error handler for unhandled routes
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
  });
});

app.use(errorHandler);

// Add graceful shutdown handler for SIGINT
process.on('SIGINT', async () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  await prisma.$disconnect();
  if (server) {
    server.close(() => {
      process.exitCode = 0;
    });
  }
});

if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    logger.info(
      `API Documentation available at http://localhost:${PORT}/api-docs`
    );
  });

  // Add server error handler
  server.on('error', (error) => {
    logger.error('Server error:', error);
    throw error;
  });
}

module.exports = app;
