import { useFocusEffect } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useAppContext } from '../context/AppContext';

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

interface LanguageOption {
  title: string;
  flag: string;
  languageContext: string;
}

const languageOptions: LanguageOption[] = [
  {
    title: 'English',
    flag: '🇬🇧',
    languageContext: 'Answer this question in English',
  },
  {
    title: 'Chinese',
    flag: '🇨🇳',
    languageContext: 'Answer this question in Chinese',
  },
  {
    title: 'Français',
    flag: '🇫🇷',
    languageContext: 'Answer this question in French',
  },
  {
    title: 'Deutsche',
    flag: '🇩🇪',
    languageContext: 'Answer this question in German',
  },
  {
    title: 'Русский',
    flag: '🇷🇺',
    languageContext: 'Answer this question in Russian',
  },
  {
    title: 'Türkçe',
    flag: '🇹🇷',
    languageContext: 'Answer this question in Turkish',
  },
];

const Languages = () => {
  const { selectedLanguage, setSelectedLanguage } = useAppContext();
  const gradientProgress = useSharedValue(0);

  useFocusEffect(
    React.useCallback(() => {
      setSelectedLanguage(languageOptions[0]);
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

  const renderButton = (option: LanguageOption) => {
    const isSelected = selectedLanguage?.title === option.title;

    return (
      <View className='h-[40px] min-w-[120px]'>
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
              className='flex-row items-center justify-between h-full px-3'
              onPress={() => setSelectedLanguage(option)}
            >
              <Text className='text-2xl mr-2'>{option.flag}</Text>
              <Text className='text-white font-semibold text-sm flex-1'>
                {option.title}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            className='bg-white px-3 rounded-md shadow-sm border border-gray-200 flex-row items-center justify-between h-10'
            onPress={() => setSelectedLanguage(option)}
          >
            <Text className='text-2xl mr-2'>{option.flag}</Text>
            <Text className='text-gray-800 text-sm flex-1'>{option.title}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <>
      <View className='bg-gray-200 mb-2 py-[1px] w-[95%] mx-auto' />
      <View className='flex-1 p-1'>
        <Text className='text-gray-800 text-md mb-5 font-libre-bold'>
          Select Language
        </Text>
        <View className='flex-row flex-wrap gap-2 justify-center'>
          {languageOptions.map((option, index) => (
            <View key={index}>{renderButton(option)}</View>
          ))}
        </View>
      </View>
    </>
  );
};

export default Languages;
