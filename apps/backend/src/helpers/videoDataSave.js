const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/errorHandling');
const prisma = new PrismaClient();
async function saveVideoData({
  videoUUID,
  userId,
  fileName,
  title,
  email,
  filePath,
  sourceUrl,
}) {
  try {
    const video = await prisma.video.create({
      data: {
        videoUUID,
        userId,
        fileName,
        title,
        email,
        filePath,
        fileUrl: sourceUrl,
      },
    });
    logger.info('Video data saved to database', {
      videoId: video.id,
      videoUUID,
      userId,
    });
    return video;
  } catch (error) {
    logger.error('Error saving video data:', {
      error,
      videoUUID,
      userId,
    });
    throw new Error('Failed to save video data to database');
  }
}

module.exports = saveVideoData;
