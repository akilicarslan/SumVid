interface ProcessVideoParams {
  selectedLanguage?: {
    languageContext?: string;
  } | null;
  selectedSummaryType?: {
    summaryContext?: string;
  } | null;
  videoUrl: string;
  user: { id?: string } | null | undefined;
  conversationId?: string | null;
  videoTitle?: string | null;
  thumbnailURL?: string | null;
  question?: string | null;
}

interface ProcessOneVideoParams {
  user: { id?: string } | null | undefined;
  conversationId: string;
}

export const processVideoRequest = async ({
  selectedLanguage,
  selectedSummaryType,
  videoUrl,
  user,
  conversationId,
  videoTitle,
  thumbnailURL,
  question,
}: ProcessVideoParams) => {
  const requestBody = {
    question:
      question ||
      `${selectedLanguage?.languageContext}. ${selectedSummaryType?.summaryContext}`,
    videoUrl: videoUrl,
    userID: user?.id,
    ...(conversationId && { conversationId }),
    ...(videoTitle && { title: videoTitle }),
    ...(thumbnailURL && { thumbnailUrl: thumbnailURL }),
    ...(question && { question: question }),
  };

  console.log(
    'ProcessVideo is started. Request body is here: ',
    JSON.stringify(requestBody),
  );

  const response = await fetch('http://localhost:3000/processvideo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  return await response.json();
};

export const fetchConversationData = async ({
  user,
  conversationId,
}: ProcessOneVideoParams) => {
  const requestBody = {
    userID: user?.id,
    conversationId,
  };

  console.log(
    'FetchConversationData is started. Request body is here: ',
    JSON.stringify(requestBody),
  );

  const response = await fetch('http://localhost:3000/getOneConversation', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  return await response.json();
};
