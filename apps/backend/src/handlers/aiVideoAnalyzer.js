const { v4: uuidv4 } = require('uuid');
const { PrismaClient } = require('@prisma/client');
const { VertexAI } = require('@google-cloud/vertexai');
const APIResponse = require('../utils/responseHandler');
const { monitor } = require('../monitoring');
const { logger, ErrorTracker } = require('../utils/errorHandling');

const prisma = new PrismaClient();

async function generateContent(req, res) {
  try {
    monitor.recordRequest({
      duration: 0,
      statusCode: 200,
      memoryUsed: 0,
    });

    const {
      question,
      videoUrl,
      conversationId,
      userID,
      title,
      thumbnailUrl,
      language,
    } = req.body;
    logger.info('Received request body:', req.body);
    let conversationHistory = [];
    let conversation;

    if (!question || !videoUrl) {
      return res
        .status(400)
        .json(new APIResponse('error', 'Question and video URL are required'));
    }

    // Find or create conversation
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { conversationUUID: conversationId },
        include: { messages: true },
      });

      if (!conversation) {
        return res
          .status(404)
          .json(new APIResponse('error', 'Conversation not found'));
      }

      // Convert stored messages to conversation history format
      conversationHistory = conversation.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
    }

    const vertexAI = new VertexAI({
      project: process.env.GOOGLE_PROJECT_ID,
      location: process.env.GOOGLE_LOCATION || 'us-central1',
    });

    const model = vertexAI.getGenerativeModel({
      model: process.env.AI_MODEL_NAME || 'gemini-1.5-flash-001',
    });

    // Prepare video and text parts for the request
    const filePart = {
      file_data: {
        file_uri: videoUrl,
        mime_type: 'video/mp4',
      },
    };

    const textPart = {
      text:
        question ||
        'Provide a description of the video including any important audio or speech.',
    };

    // Create the initial request contents with video analysis
    let contents = [];

    // If this is the first message, include video analysis
    if (conversationHistory.length === 0) {
      contents = [
        {
          role: 'user',
          parts: [filePart, textPart],
        },
      ];
    } else {
      // For follow-up questions, include conversation history and new question
      contents = [
        ...conversationHistory.map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.content }],
        })),
        {
          role: 'user',
          parts: [filePart, { text: question }],
        },
      ];
    }
    logger.info('Preparing AI model contents:', contents);
    // Generate content with the appropriate request structure
    const result = await model.generateContent({ contents });
    const response = await result.response;
    logger.info('AI model response:', response);

    // Store conversation and message if it's a new conversation
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          conversationUUID: uuidv4(),
          videoURL: videoUrl,
          title: title,
          thumbnailURL: thumbnailUrl,
          userId: userID,
          language: language,
          messages: {
            create: [
              {
                role: 'user',
                content: question,
              },
              {
                role: 'assistant',
                content: response.candidates[0].content.parts[0].text,
              },
            ],
          },
        },
        include: { messages: true },
      });
    } else {
      // Add new messages to existing conversation
      await prisma.message.createMany({
        data: [
          {
            conversationId: conversation.id,
            role: 'user',
            content: question,
          },
          {
            conversationId: conversation.id,
            role: 'assistant',
            content: response.candidates[0].content.parts[0].text,
          },
        ],
      });
    }

    logger.info('AI video analysis completed', {
      videoUrl,
      conversationId: conversation.conversationUUID,
    });

    res.json(
      new APIResponse('success', 'Video analysis completed', {
        analysis: response.candidates[0].content.parts[0].text,
        conversationId: conversation.conversationUUID,
        messages: await prisma.message.findMany({
          where: { conversationId: conversation.id },
          orderBy: { timestamp: 'asc' },
        }),
      })
    );
  } catch (error) {
    ErrorTracker.track(error, req);
    logger.error('AI Video Analysis Error:', {
      error,
      question: req.body.question,
      videoUrl: req.body.videoUrl,
      conversationId: req.body.conversationId,
      userID: req.body.userID,
      language: req.body.language,
      title: req.body.title,
      thumbnailUrl: req.body.thumbnailUrl,
    });

    res
      .status(500)
      .json(
        new APIResponse('error', 'Failed to analyze video', null, error.message)
      );
  }
}

module.exports = { generateContent };
