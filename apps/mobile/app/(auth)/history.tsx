import React from 'react';
import { FlatList, Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface VideoItem {
  id: string;
  imageUri: string;
  title: string;
}

const dummyData: VideoItem[] = [
  {
    id: '1',
    imageUri: 'https://example.com/video1-thumbnail.jpg',
    title: 'Introduction to React Native',
  },
  {
    id: '2',
    imageUri: 'https://example.com/video2-thumbnail.jpg',
    title: 'Building UI with NativeWind',
  },
  {
    id: '3',
    imageUri: 'https://example.com/video3-thumbnail.jpg',
    title: 'State Management in React Native',
  },
  {
    id: '4',
    imageUri: 'https://example.com/video4-thumbnail.jpg',
    title: 'Navigation with Expo Router',
  },
];

const VideoCard: React.FC<{ item: VideoItem }> = ({ item }) => (
  <View className='bg-white rounded-lg shadow-md m-2 shadow-gray-300'>
    <Image
      source={{ uri: item.imageUri }}
      className='w-full h-40'
      resizeMode='cover'
    />
    <Text className='p-2 text-base font-semibold'>{item.title}</Text>
  </View>
);

const History: React.FC = () => {
  return (
    <SafeAreaView className='flex-1 bg-gray-300'>
      <FlatList
        data={dummyData}
        renderItem={({ item }) => <VideoCard item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 10 }}
        style={{
          marginBottom: -40,
          flex: 1,
        }}
      />
    </SafeAreaView>
  );
};

export default History;
