const os = require('os');
const { logger } = require('../utils/errorHandling');

class ApplicationMonitor {
  constructor(memoryThreshold = 0.9) {
    this.stats = {
      requests: 0,
      errors: 0,
      videoUploads: 0,
      totalUploadSize: 0,
      avgResponseTime: 0,
      totalResponseTime: 0,
    };
    this.memoryThreshold = memoryThreshold;
    this.startMemoryMonitoring();
    this.startMetricsLogging();
  }

  // Request tracking
  recordRequest({ duration, statusCode, memoryUsed }) {
    this.stats.requests++;
    this.stats.totalResponseTime += duration;
    this.stats.avgResponseTime =
      this.stats.totalResponseTime / this.stats.requests;

    if (duration > 1000) {
      logger.warn('Slow Request Detected', {
        duration,
        statusCode,
        memoryUsed,
      });
    }
  }

  recordError() {
    this.stats.errors++;
  }

  recordVideoUpload(size) {
    this.stats.videoUploads++;
    this.stats.totalUploadSize += size;
  }

  // System monitoring
  getSystemStats() {
    return {
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
        heapUsage: process.memoryUsage(),
      },
      cpu: os.loadavg(),
      uptime: os.uptime(),
    };
  }

  // Memory monitoring
  checkMemory() {
    const used = process.memoryUsage();
    const heapUsed = used.heapUsed / used.heapTotal;

    if (heapUsed > this.memoryThreshold) {
      logger.warn('High Memory Usage', {
        heapUsed: `${(heapUsed * 100).toFixed(2)}%`,
        rss: `${(used.rss / 1024 / 1024).toFixed(2)}MB`,
        external: `${(used.external / 1024 / 1024).toFixed(2)}MB`,
      });
    }

    return used;
  }

  startMemoryMonitoring(interval = 5 * 60 * 1000) {
    // 5 minutes
    setInterval(() => this.checkMemory(), interval);
  }

  // Performance monitoring middleware
  createPerformanceMonitor() {
    return (req, res, next) => {
      const start = process.hrtime();
      const startMemory = process.memoryUsage().heapUsed;

      // Add response tracking
      const oldWrite = res.write;
      const oldEnd = res.end;
      const chunks = [];

      res.write = (...args) => {
        chunks.push(args[0]);
        return oldWrite.apply(res, args);
      };

      res.end = (...args) => {
        if (args[0]) {
          chunks.push(args[0]);
        }
        oldEnd.apply(res, args);
      };

      res.on('finish', () => {
        const [seconds, nanoseconds] = process.hrtime(start);
        const duration = seconds * 1000 + nanoseconds / 1000000;
        const memoryUsed = process.memoryUsage().heapUsed - startMemory;

        const metrics = {
          method: req.method,
          url: req.originalUrl,
          statusCode: res.statusCode,
          duration: `${duration.toFixed(2)}ms`,
          memoryUsed: `${Math.round(memoryUsed / 1024)}KB`,
          contentLength: res.get('Content-Length'),
        };

        this.recordRequest({
          duration,
          statusCode: res.statusCode,
          memoryUsed,
        });
        logger.debug('Request completed', metrics);
      });

      next();
    };
  }

  // Metrics logging
  getMetrics() {
    return Object.assign({}, this.stats, {
      system: this.getSystemStats(),
      timestamp: new Date().toISOString(),
    });
  }

  startMetricsLogging(interval = 5 * 60 * 1000) {
    // 5 minutes
    setInterval(() => {
      const metrics = this.getMetrics();
      logger.info('Application Metrics', { metrics });
    }, interval);
  }
}

// Create singleton instance
const monitor = new ApplicationMonitor();

// Export the bound middleware function
module.exports = {
  monitor,
  performanceMonitor: (req, res, next) =>
    monitor.createPerformanceMonitor()(req, res, next),
};
