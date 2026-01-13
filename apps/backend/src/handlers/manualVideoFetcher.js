const { Storage } = require('@google-cloud/storage');
const { v4: uuidv4 } = require('uuid');
const ytdl = require('ytdl-core');
const { logger, ErrorTracker } = require('../utils/errorHandling');
const saveVideoData = require('../helpers/videoDataSave');

class VideoUploadResponse {
  constructor(status, message, error = null) {
    this.status = status;
    this.message = message;
    if (error) this.error = error;
  }
}

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
];

const getRandomUserAgent = () => {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
};

/**
 * @swagger
 * /api/videos/fetch:
 *   post:
 *     summary: Fetch and process a YouTube video
 *     description: Downloads a YouTube video, uploads it to Google Cloud Storage, and saves metadata
 *     tags:
 *       - Videos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - youtubeUrl
 *             properties:
 *               youtubeUrl:
 *                 type: string
 *                 description: Valid YouTube video URL
 *                 example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
 *     responses:
 *       200:
 *         description: Video successfully processed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 message:
 *                   type: string
 *                   example: "Video processed successfully"
 *                 error:
 *                   type: object
 *                   properties:
 *                     videoUrl:
 *                       type: string
 *                       example: "https://storage.googleapis.com/bucket/video.mp4"
 *                     videoUUID:
 *                       type: string
 *                       example: "123e4567-e89b-12d3-a456-426614174000"
 *                     title:
 *                       type: string
 *                       example: "Video Title"
 *                     originalUrl:
 *                       type: string
 *                       example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
 *       400:
 *         description: Bad request - Invalid or missing YouTube URL
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "error"
 *                 message:
 *                   type: string
 *                   example: "Invalid YouTube URL"
 *       403:
 *         description: Forbidden - Private or restricted video
 *       409:
 *         description: Conflict - Video already exists
 *       500:
 *         description: Internal server error
 */
async function fetchVideo(req, res) {
  let hasResponded = false;
  let file;
  let videoInfo;

  const sendErrorResponse = (status, message, error) => {
    if (!hasResponded) {
      hasResponded = true;
      res.status(status).json(new VideoUploadResponse('error', message, error));
    }
  };

  try {
    logger.info(`Starting video fetch process for URL: ${req.body.youtubeUrl}`);

    const videoUUID = uuidv4();
    const { youtubeUrl, userID, userEmail } = req.body;

    logger.info(`Request body validation:`, { youtubeUrl, userID, userEmail });

    if (!youtubeUrl) {
      logger.warn('No YouTube URL provided in request');
      return sendErrorResponse(400, 'No YouTube URL provided');
    }

    // Validate YouTube URL
    if (!ytdl.validateURL(youtubeUrl)) {
      return sendErrorResponse(400, 'Invalid YouTube URL');
    }

    // Move storage initialization before the try-catch block for videoInfo
    const storage = new Storage();
    const bucketName = process.env.GOOGLE_STORAGE_BUCKET;

    if (!bucketName) {
      logger.error('Bucket name not configured in environment');
      return sendErrorResponse(
        500,
        'Storage configuration error',
        'bucket name not configured'
      );
    }

    try {
      videoInfo = await ytdl.getInfo(youtubeUrl);
      // Check if video is available
      if (videoInfo.videoDetails.isPrivate) {
        logger.warn(`Attempted to fetch private video: ${youtubeUrl}`);
        return sendErrorResponse(
          403,
          'This video is private and cannot be accessed'
        );
      }

      if (videoInfo.videoDetails.isLiveContent) {
        logger.warn(`Attempted to fetch live stream: ${youtubeUrl}`);
        return sendErrorResponse(400, 'Live streams cannot be processed');
      }

      // Check for available format
      const format = videoInfo.formats.find(
        (format) =>
          format.container === 'mp4' && format.hasVideo && format.hasAudio
      );

      if (!format) {
        logger.warn(`No suitable format available for video: ${youtubeUrl}`);
        return sendErrorResponse(400, 'No suitable video format available');
      }

      logger.info('Found suitable format:', {
        quality: format.qualityLabel,
        container: format.container,
        codecs: format.codecs,
        videoUrl: youtubeUrl,
      });

      // Create sanitized values
      const videoTitle = videoInfo.videoDetails.title;
      const sanitizedFileName = `${videoTitle.replace(/[^a-z0-9]/gi, '_')}.mp4`;
      const sanitizedEmail = `${userEmail.replace(/[^a-z0-9]/gi, '_')}`;

      const objectName = `sumvid_user_videos/${userID}/${sanitizedEmail}/${videoUUID}-${sanitizedFileName}`;
      const bucket = storage.bucket(bucketName);
      file = bucket.file(objectName);

      // Check if object exists before proceeding
      const [exists] = await file.exists();
      if (exists) {
        return sendErrorResponse(
          409,
          'Video already exists',
          'a video with this name already exists in storage'
        );
      }

      const writeStream = file.createWriteStream({
        metadata: {
          contentType: 'video/mp4',
        },
      });

      // Now proceed with video stream creation and event listeners
      const createVideoStream = (youtubeUrl) => {
        return ytdl(youtubeUrl, {
          quality: 'highestvideo',
          filter: (format) =>
            format.container === 'mp4' && format.hasVideo && format.hasAudio,
          requestOptions: {
            headers: {
              'User-Agent': getRandomUserAgent(),
              Accept:
                'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'en-US,en;q=0.5',
              Connection: 'keep-alive',
              Cookie: process.env.YOUTUBE_COOKIE || '',
            },
          },
        });
      };

      const startDownload = async () => {
        const videoStream = createVideoStream(youtubeUrl);

        videoStream.on('error', async (err) => {
          logger.error('YouTube download error:', {
            error: err,
            message: err.message,
            statusCode: err.statusCode,
            videoUUID,
          });

          if (!hasResponded) {
            hasResponded = true;
            // Clean up and send error response
            try {
              const [exists] = await file.exists();
              if (exists) {
                await file.delete();
                logger.info(`Cleaned up partial upload for ${videoUUID}`);
              }
            } catch (deleteError) {
              logger.error(
                `Failed to clean up partial upload for ${videoUUID}:`,
                deleteError
              );
            }

            return sendErrorResponse(
              500,
              `Failed to download video: ${err.message}`
            );
          }
        });

        videoStream.once('response', (response) => {
          logger.info(`Received response from YouTube for ${videoUUID}:`, {
            statusCode: response.statusCode,
            headers: response.headers,
          });
        });

        videoStream.on('info', (info, format) => {
          logger.info(`Starting download for video ${videoUUID}:`, {
            title: info.videoDetails.title,
            lengthSeconds: info.videoDetails.lengthSeconds,
            format: format.qualityLabel,
            container: format.container,
          });
        });

        // Add progress monitoring
        videoStream.on('progress', (chunkLength, downloaded, total) => {
          const progress = (downloaded / total) * 100;
          if (progress % 10 === 0) {
            // Log every 10% progress
            logger.info(`Download progress for ${videoUUID}:`, {
              progress: `${progress.toFixed(2)}%`,
              downloaded,
              total,
              url: youtubeUrl,
            });
          }
        });

        // Add timeout handling
        const downloadTimeout = setTimeout(() => {
          if (!hasResponded) {
            videoStream.destroy();
            writeStream.destroy();
            sendErrorResponse(
              500,
              'Video download timed out',
              'Download took too long'
            );
          }
        }, 300000); // 5 minute timeout

        writeStream.on('error', (err) => {
          logger.error(`Write stream error for video ${videoUUID}:`, {
            error: err,
            stack: err.stack,
            details: err.details || 'No additional details',
          });
          sendErrorResponse(
            500,
            'Failed to upload video to storage',
            err.message
          );
          clearTimeout(downloadTimeout);
          videoStream.destroy();
        });

        videoStream.pipe(writeStream);

        writeStream.on('finish', async () => {
          clearTimeout(downloadTimeout);
          const publicUrl = `https://storage.googleapis.com/${bucketName}/${objectName}`;

          logger.info(`Write stream finished for video ${videoUUID}:`, {
            publicUrl,
            objectName,
            bucketName,
          });

          try {
            await saveVideoData({
              videoUUID,
              userId: req.user.id,
              fileName: sanitizedFileName,
              title: videoTitle,
              email: req.user.email,
              filePath: publicUrl,
              sourceUrl: youtubeUrl,
            });

            logger.info(
              `Successfully processed video ${videoUUID} for user ${req.user.email}`
            );

            res.json(
              new VideoUploadResponse(
                'success',
                'Video processed successfully',
                {
                  videoUrl: publicUrl,
                  videoUUID,
                  title: videoTitle,
                  originalUrl: youtubeUrl,
                }
              )
            );
          } catch (dbError) {
            logger.error(
              `Database save error for video ${videoUUID}:`,
              dbError
            );

            // Delete the uploaded video from Google Cloud Storage
            try {
              await file.delete();
              logger.info(
                `Cleaned up video file ${objectName} after database save failure`
              );
            } catch (deleteError) {
              logger.error(
                `Failed to delete video file ${objectName} after database save failure:`,
                deleteError
              );
            }

            res
              .status(500)
              .json(
                new VideoUploadResponse(
                  'error',
                  'Failed to save video metadata',
                  dbError.message
                )
              );
          }
        });

        // Add cleanup on request close/abort
        req.on('close', () => {
          if (!hasResponded) {
            videoStream.destroy();
            writeStream.destroy();
            clearTimeout(downloadTimeout);
            logger.warn(`Request closed prematurely for video ${videoUUID}`);
          }
        });
      };

      await startDownload();
    } catch (ytError) {
      logger.error('YouTube info fetch error:', {
        error: ytError,
        message: ytError.message,
        stack: ytError.stack,
        url: youtubeUrl,
      });
      return sendErrorResponse(
        400,
        'Could not fetch video info. Video might be unavailable or restricted'
      );
    }
  } catch (error) {
    ErrorTracker.track(error, req);
    logger.error('Unexpected error in video processing:', error);
    return sendErrorResponse(500, 'Internal server error', error.message);
  }
}

module.exports = { fetchVideo };
