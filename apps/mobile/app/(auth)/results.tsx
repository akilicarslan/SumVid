import VideoWindow from '@/components/VideoWindow';
import { useAppContext } from '@/context/AppContext';
import {
  fetchConversationData,
  processVideoRequest,
} from '@/src/api/videoProcessing';
import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { OneConversationResponse } from './types.ts';

const Results = () => {
  const isFocused = useIsFocused();
  const [message, setMessage] = useState('');
  const [resultsData, setResultsData] =
    useState<OneConversationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { conversationId, homeScreenVideoUrl } = useAppContext();
  const { user } = useUser();
  const router = useRouter();
  const navigation = useNavigation();
  const { previousScreen, videoUrlFromVideoAnalysis } = useLocalSearchParams<{
    previousScreen: string;
    videoUrlFromVideoAnalysis: string;
  }>();

  // Add ref for ScrollView
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    let isSubscribed = true;

    const fetchData = async () => {
      try {
        if (conversationId && isFocused) {
          const data = await fetchConversationData({
            conversationId,
            user,
          });
          if (isSubscribed && isFocused) {
            console.log(
              'FetchConversationData response:',
              JSON.stringify(data),
            );
            setResultsData(data);
            if (scrollViewRef.current) {
              setTimeout(() => {
                scrollViewRef.current?.scrollToEnd({ animated: true });
              }, 500);
            }
          }
        }
      } catch (error) {
        if (isSubscribed && isFocused) {
          Alert.alert('Error', 'Failed to fetch conversation data');
        }
      } finally {
        if (isSubscribed && isFocused) {
          setIsLoading(false);
        }
      }
    };

    if (isFocused) {
      fetchData();
    }

    return () => {
      isSubscribed = false;
    };
  }, [conversationId, isFocused]);

  const handleSend = async () => {
    if (!conversationId || !user || !isFocused) return;

    setIsLoading(true);
    try {
      const response = await processVideoRequest({
        question: message.trim(),
        conversationId: conversationId,
        user,
        videoUrl: videoUrlFromVideoAnalysis || homeScreenVideoUrl,
      });

      console.log('processVideoRequest response', JSON.stringify(response));

      setResultsData(response);
      setMessage('');
      if (scrollViewRef.current) {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to process request', [
        {
          text: 'Try Again',
          onPress: () => handleSend(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Add this useEffect to set up the header
  useEffect(() => {
    if (previousScreen === 'home') {
      navigation.setOptions({
        headerLeft: () => (
          <TouchableOpacity
            onPress={() => {
              router.back();
            }}
            style={{ marginLeft: 10, marginBottom: 25 }}
          >
            <Ionicons name='arrow-back' size={24} color='#000' />
          </TouchableOpacity>
        ),
        headerShown: true,
        headerTitle: '',
        headerTransparent: true,
      });
    }
  }, [navigation, previousScreen]);

  if (!resultsData || resultsData.status !== 'success') {
    return null;
  }

  let renderData =
    resultsData?.data?.conversation?.messages || resultsData?.data?.messages;

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className='flex-1 bg-white'
      >
        <View className='flex-1'>
          <Text className='text-2xl font-bold p-4'>Results</Text>

          <ScrollView
            ref={scrollViewRef}
            className='flex-1 px-4 pt-4'
            // Add this prop to improve scrolling experience
            showsVerticalScrollIndicator={false}
          >
            <View className='w-full h-50 mb-4'>
              <VideoWindow
                url={videoUrlFromVideoAnalysis || homeScreenVideoUrl}
                setVideoTitle={() => {}}
                setThumbnailURL={() => {}}
              />
            </View>
            {renderData?.slice(1).map((msg) => (
              <View
                key={msg.id}
                className={`mb-4 max-w-[80%] ${
                  msg.role === 'user' ? 'self-end' : 'self-start'
                }`}
              >
                <View
                  className={`p-3 rounded-lg ${
                    msg.role === 'user' ? 'bg-blue-100' : 'bg-blue-900'
                  }`}
                >
                  <Text
                    className={`${
                      msg.role === 'user' ? 'text-blue-900' : 'text-white'
                    }`}
                  >
                    {msg.content}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View className='p-4 border-t border-gray-200'>
            {isLoading && (
              <View className='items-center mb-2'>
                <ActivityIndicator size='small' color='#6c47ff' />
              </View>
            )}

            <View className='flex-row items-center'>
              <TextInput
                value={message}
                onChangeText={setMessage}
                placeholder='Type your message...'
                className='bg-gray-100 p-3 rounded-2xl flex-1 mr-2'
                multiline
                textAlignVertical='center'
                style={{
                  maxHeight: 100,
                  minHeight: 40,
                }}
              />
              <TouchableOpacity
                onPress={handleSend}
                disabled={isLoading || !message.trim()}
              >
                <Ionicons
                  name='send'
                  size={24}
                  color={isLoading || !message.trim() ? 'gray' : '#6c47ff'}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Results;
