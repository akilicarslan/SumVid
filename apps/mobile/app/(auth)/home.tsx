import HomeVideoHistory from '@/components/HomeVideoHistory';
import NoJourney from '@/components/NoJourney';
import { fetchUserConversationHistory } from '@/src/api/userConversationHistory';
import { useUser } from '@clerk/clerk-expo';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, SafeAreaView, View } from 'react-native';

const Home = () => {
  const { user } = useUser();
  const [hasHistory, setHasHistory] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadConversationHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      if (!user?.id) {
        throw new Error('User ID is required');
      }
      const response = await fetchUserConversationHistory(user.id);
      setHasHistory(
        response.status === 'success' &&
          response.data?.conversations.length > 0,
      );
      console.log(
        'fetchUserConversationHistory data fetch success:',
        JSON.stringify(response.data?.conversations),
      );
      setConversationHistory(response.data?.conversations || []);
    } catch (error) {
      console.error('Failed to fetch conversation history:', error);
      setHasHistory(false);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      if (user?.id) {
        loadConversationHistory();
      }
    }, [user?.id, loadConversationHistory]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadConversationHistory();
    setRefreshing(false);
  }, [loadConversationHistory]);

  if (isLoading) {
    return (
      <SafeAreaView className='flex-1 bg-white'>
        <View className='flex-1 justify-center items-center'>
          <ActivityIndicator size='large' color='#6c47ff' />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className='flex-1 bg-white'>
      {hasHistory ? (
        <HomeVideoHistory
          conversationHistory={conversationHistory}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      ) : (
        <NoJourney refreshing={refreshing} onRefresh={onRefresh} />
      )}
    </SafeAreaView>
  );
};

export default Home;
