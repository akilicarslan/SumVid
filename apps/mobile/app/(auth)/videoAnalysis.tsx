import { useAppContext } from '@/context/AppContext';
import { processVideoRequest } from '@/src/api/videoProcessing';
import { useUser } from '@clerk/clerk-expo';
import { router, useLocalSearchParams } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';
import { Alert, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const VideoAnalysis = () => {
  const animation = useRef<LottieView | null>(null);
  const textOpacity = useSharedValue(1);
  const {
    selectedSummaryType,
    selectedLanguage,
    videoTitle,
    thumbnailURL,
    setVideoUrl,
    conversationId,
    setConversationId,
  } = useAppContext();
  const { user } = useUser();

  const { videoUrl } = useLocalSearchParams<{ videoUrl: string }>();

  useEffect(() => {
    animation.current?.play();

    textOpacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 1000 }),
        withTiming(1, { duration: 1000 }),
      ),
      -1,
      true,
    );
  }, []);

  useEffect(() => {
    const handleVideoProcessing = async () => {
      try {
        const data = await processVideoRequest({
          selectedLanguage,
          selectedSummaryType,
          videoUrl,
          user,
          videoTitle,
          thumbnailURL,
        });

        console.log('Video processing response:', JSON.stringify(data));
        setVideoUrl('');
        setConversationId(data?.data?.conversationId);

        router.push({
          pathname: '/results',
          params: {
            videoUrlFromVideoAnalysis: videoUrl,
          },
        });
      } catch (error) {
        console.error('Error processing video:', error);
        Alert.alert('Error', 'Something went wrong', [
          { text: 'OK', onPress: () => console.log('OK Pressed') },
        ]);
        setVideoUrl('');
        router.back();
      }
    };

    if (videoUrl && user?.id) {
      handleVideoProcessing();
    }
  }, [user?.id, videoUrl]);

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  return (
    <View className='flex-1 items-center justify-center bg-white'>
      <LottieView
        ref={animation}
        style={{
          width: 200,
          height: 200,
        }}
        source={require('../../assets/images/splash_lottie.json')}
        autoPlay
        loop
      />
      <Animated.Text
        style={animatedTextStyle}
        className='font-libre text-lg text-center px-8 mt-4'
      >
        Video Analysis in Progress{'\n'}
        You will be redirected to result page soon.
      </Animated.Text>
    </View>
  );
};

export default VideoAnalysis;
