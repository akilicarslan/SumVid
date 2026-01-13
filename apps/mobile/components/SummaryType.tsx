import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useAppContext } from '../context/AppContext';

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

interface SummaryOption {
  title: string;
  info: string;
  summaryContext: string;
}

const summaryOptions: SummaryOption[] = [
  {
    title: 'Brief Summary',
    info: 'A concise overview of the main points, perfect for quick understanding.',
    summaryContext: 'Provide a brief summary of the video',
  },
  {
    title: 'Detailed Summary',
    info: 'An in-depth analysis covering all aspects of the content in detail.',
    summaryContext: 'Provide a detailed summary of the video',
  },
  {
    title: 'Key Points',
    info: 'Essential takeaways and crucial information highlighted in bullet points.',
    summaryContext: 'Provide a summary of the video with key points',
  },
  {
    title: 'Timeline Summary',
    info: 'Events and information organized chronologically for better context.',
    summaryContext: 'Provide a summary of the video with timeline',
  },
  {
    title: 'Technical Analysis',
    info: 'Detailed technical breakdown with specific terminology and concepts.',
    summaryContext: 'Provide a technical analysis of the video',
  },
  {
    title: 'Questions and Answers',
    info: 'Common questions addressed with clear, detailed answers.',
    summaryContext: 'Provide a summary of the video with questions and answers',
  },
  {
    title: 'Comparative Analysis',
    info: 'Compares and contrasts different aspects, highlighting similarities and differences.',
    summaryContext: 'Provide a comparative analysis of the video',
  },
  {
    title: 'Research Summary',
    info: 'Academic-focused overview with methodology, findings, and citations.',
    summaryContext: 'Provide a research summary of the video',
  },
  {
    title: 'Simplified Version',
    info: 'Complex information explained in simple, easy-to-understand terms.',
    summaryContext: 'Provide a simplified version of the video',
  },
];

const SummaryType = () => {
  const { selectedSummaryType, setSelectedSummaryType } = useAppContext();
  const [selectedInfo, setSelectedInfo] = useState<SummaryOption | null>(null);
  const gradientProgress = useSharedValue(0);

  useFocusEffect(
    React.useCallback(() => {
      setSelectedSummaryType(summaryOptions[0]);
    }, []),
  );

  React.useEffect(() => {
    gradientProgress.value = withRepeat(
      withTiming(1, { duration: 1500 }),
      -1,
      true,
    );
  }, []);

  const animatedGradientStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: gradientProgress.value * -100 }],
    width: '200%',
  }));

  const renderButton = (option: SummaryOption) => {
    const isSelected = selectedSummaryType?.title === option.title;

    return (
      <View className='h-[40px] min-w-[100px]'>
        {isSelected ? (
          <View className='h-10 rounded-xl overflow-hidden relative'>
            <AnimatedGradient
              colors={['#2563EB', '#4F46E5', '#2563EB', '#4F46E5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                { position: 'absolute', height: '100%' },
                animatedGradientStyle,
              ]}
            />
            <TouchableOpacity
              className='flex-row items-center h-full px-2'
              onPress={() => setSelectedSummaryType(option)}
            >
              <Text className='text-white font-semibold mr-1 text-sm'>
                {option.title}
              </Text>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  setSelectedInfo(option);
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name='information-circle-outline'
                  size={18}
                  color='white'
                />
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            className='bg-white px-2 rounded-md shadow-sm border border-gray-200 flex-row items-center h-10'
            onPress={() => setSelectedSummaryType(option)}
          >
            <Text className='text-gray-800 mr-1 text-sm'>{option.title}</Text>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                setSelectedInfo(option);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name='information-circle-outline'
                size={18}
                color='#6B7280'
              />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <>
      <View className=' bg-gray-200 py-[1px] w-[95%] mx-auto' />
      <View className='p-1 mb-5'>
        <Text className='text-gray-800 text-md my-5 font-libre-bold'>
          Summary Type
        </Text>
        <View className='flex-row flex-wrap gap-2 justify-center'>
          {summaryOptions.map((option, index) => (
            <View key={index}>{renderButton(option)}</View>
          ))}
        </View>
      </View>

      <Modal
        visible={selectedInfo !== null}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setSelectedInfo(null)}
      >
        <TouchableOpacity
          className='flex-1 bg-black/50 justify-center items-center'
          activeOpacity={1}
          onPress={() => setSelectedInfo(null)}
        >
          <View className='bg-white m-4 p-2 rounded-2xl w-[90%]'>
            <Text className='text-lg font-bold mb-2'>
              {selectedInfo?.title}
            </Text>
            <Text className='text-gray-600'>{selectedInfo?.info}</Text>
            <TouchableOpacity
              className='mt-4 self-end'
              onPress={() => setSelectedInfo(null)}
            >
              <Text className='text-blue-600 font-semibold'>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

export default SummaryType;
