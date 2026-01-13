import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface NoJourneyProps {
  refreshing: boolean;
  onRefresh: () => void;
}

const NoJourney: React.FC<NoJourneyProps> = ({ refreshing, onRefresh }) => {
  const rotationAnimation = useSharedValue(0);

  useEffect(() => {
    // Start the animation when component mounts
    rotationAnimation.value = withRepeat(
      withSequence(
        withTiming(-15, { duration: 500 }),
        withTiming(15, { duration: 500 }),
      ),
      -1, // -1 means infinite repetition
      true, // reverse animation
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotationAnimation.value}deg` }],
  }));

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View className='flex-1 px-5'>
        <Text className='font-libre-bold text-3xl mb-8 '>Your AI Journey</Text>
        <View className='flex-1 justify-center items-center px-5'>
          <View className='items-center mb-4'>
            <Animated.View style={animatedStyle}>
              <Ionicons name='folder-open-outline' size={50} color='gray' />
            </Animated.View>
          </View>
          <Text className='font-libre-bold text-2xl text-center'>
            You don't have any AI journey yet.
          </Text>
          <Text className='font-libre text-gray-500 text-base text-center mt-2 mb-8'>
            Start with search button below
          </Text>
        </View>

        {/* <Text className="mt-5 text-base">
          Welcome, {user?.emailAddresses[0].emailAddress} 🎉
        </Text> */}
      </View>
    </ScrollView>
  );
};

export default NoJourney;
