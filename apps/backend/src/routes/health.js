const express = require('express');
const { PrismaClient } = require('@prisma/client');
// const { Storage } = require('@google-cloud/storage');
const monitoring = require('../monitoring');
const { logger } = require('../utils/errorHandling');
const router = express.Router();

const prisma = new PrismaClient();
// const storage = new Storage();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Get system health status
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: System is healthy
 *       503:
 *         description: System is unhealthy
 */
router.get('/', async (req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;

    // Check GCS connection
    // await storage.getBuckets();

    // Get metrics if available, otherwise provide defaults
    const metrics = monitoring.getMetrics?.() || {
      requests: 0,
      errors: 0,
      videoUploads: 0,
    };

    const memoryUsage = process.memoryUsage();

    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        // storage: 'connected',
      },
      metrics: {
        requests: metrics.requests,
        errors: metrics.errors,
        videoUploads: metrics.videoUploads,
      },
      system: {
        memory: {
          heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
          heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
          external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`,
        },
        uptime: `${Math.round(process.uptime() / 3600)} hours`,
      },
    });
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
    });
  }
});

// Export the router instead of the metrics object
module.exports = router;
