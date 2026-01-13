export const fetchUserConversationHistory = async (userID: string) => {
  try {
    const response = await fetch(
      'http://localhost:3000/getConversationHistory',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userID }),
      },
    );

    if (!response.ok) {
      throw new Error('Failed to fetch conversation history');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching conversation history:', error);
    throw error;
  }
};
