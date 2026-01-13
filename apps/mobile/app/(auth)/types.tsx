export type OneConversationResponse = {
  status: string;
  message: string;
  data: {
    conversation: {
      id: number;
      conversationUUID: string;
      userId: string;
      videoURL: string;
      title: string;
      createdAt: string;
      updatedAt: string;
      thumbnailURL: string;
      messages?: Array<{
        id: number;
        conversationId: number;
        role: string;
        content: string;
        timestamp: string;
      }>;
    };
    messages?: Array<{
      id: number;
      conversationId: number;
      role: string;
      content: string;
      timestamp: string;
    }>;
  };
  timestamp: string;
};
