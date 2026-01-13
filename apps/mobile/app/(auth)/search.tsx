import Languages from '@/components/Languages';
import SearchSlide from '@/components/SearchSlide';
import SummaryType from '@/components/SummaryType';
import VideoWindow from '@/components/VideoWindow';
import { useAppContext } from '@/context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const SearchScreen = () => {
  const router = useRouter();
  const { videoUrl, setVideoUrl, setVideoTitle, setThumbnailURL } =
    useAppContext();
  const [inputValue, setInputValue] = useState('');
  const [showError, setShowError] = useState(false);

  const handleInputChange = (text: string) => {
    setInputValue(text);
    setVideoUrl(text);
  };

  const handleSlideComplete = () => {
    if (!videoUrl || !isValidYoutubeUrl(videoUrl)) {
      setShowError(true);
      return;
    }
    setInputValue('');
    router.push({
      pathname: '/videoAnalysis',
      params: { videoUrl },
    });
  };

  const handleClear = () => {
    setVideoUrl('');
    setInputValue('');
  };

  const isValidYoutubeUrl = (url: string): boolean => {
    if (!url) return false;

    // Supported YouTube URL patterns
    const patterns = [
      // Standard watch URLs
      /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?(?=.*v=([^&]+))(?:\S+)?$/,
      // Embed URLs
      /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([^?]+)(?:\S+)?$/,
      // Short-form URLs
      /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([^?]+)(?:\S+)?$/,
    ];

    // Check if URL matches any pattern and video ID is 11 characters
    return patterns.some((pattern) => {
      const match = url.match(pattern);
      return match && match[1] && match[1].length === 11;
    });
  };

  useFocusEffect(
    React.useCallback(() => {
      handleClear();

      return () => {};
    }, []),
  );

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <ScrollView>
        <View className='p-4'>
          <Text className='font-libre-bold text-2xl'>
            Enter Youtube Video URL
          </Text>
          <Text className='font-libre-italic text-sm text-gray-500 pt-1'>
            This where the magic begins, copy Youtube url and paste there. Rest
            is on us!
          </Text>

          <View className='flex-row items-center mt-4 border rounded-lg border-gray-300 px-2 py-3'>
            <Ionicons name='logo-youtube' size={25} color='red' />
            <TextInput
              className='flex-1 ml-2 font-libre-italic'
              placeholder='Youtube url here:'
              value={inputValue}
              onChangeText={handleInputChange}
            />
            <TouchableOpacity onPress={handleClear}>
              <Text className='text-blue-500 font-libre-bold'>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
        <VideoWindow
          url={videoUrl}
          setVideoTitle={setVideoTitle}
          setThumbnailURL={setThumbnailURL}
        />
        <SummaryType />
        <Languages />
        <View className='mt-auto mb-8'>
          <SearchSlide
            onSlideComplete={handleSlideComplete}
            disabled={!videoUrl || !isValidYoutubeUrl(videoUrl)}
          />
        </View>
      </ScrollView>

      <Modal
        visible={showError}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setShowError(false)}
      >
        <TouchableOpacity
          className='flex-1 bg-black/50 justify-center items-center'
          activeOpacity={1}
          onPress={() => setShowError(false)}
        >
          <View className='bg-white m-4 p-4 rounded-2xl w-[90%]'>
            <Text className='text-lg font-bold mb-2'>Invalid URL</Text>
            <Text className='text-gray-600'>
              Please provide a valid Youtube URL
            </Text>
            <TouchableOpacity
              className='mt-4 self-end'
              onPress={() => setShowError(false)}
            >
              <Text className='text-blue-600 font-semibold'>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default SearchScreen;
