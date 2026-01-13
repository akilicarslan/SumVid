import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import Dropdown from './Dropdown';

interface HomeVideoHistoryProps {
  conversationHistory: any[];
  refreshing: boolean;
  onRefresh: () => void;
}

const VideoCard = React.memo(({ item }: { item: any }) => {
  const router = useRouter();
  const { setConversationId, setHomeScreenVideoUrl } = useAppContext();

  const handlePress = useCallback(() => {
    setConversationId(item.conversationUUID);
    setHomeScreenVideoUrl(item.videoURL);
    router.push({
      pathname: '/results',
      params: {
        previousScreen: 'home',
      },
    });
  }, [
    item.conversationUUID,
    item.videoURL,
    router,
    setConversationId,
    setHomeScreenVideoUrl,
  ]);

  return (
    <TouchableOpacity onPress={handlePress}>
      <View className='bg-white rounded-lg shadow-md m-2 shadow-gray-300'>
        {item.thumbnailURL ? (
          <Image
            source={{ uri: item.thumbnailURL }}
            className='w-full h-40'
            resizeMode='cover'
          />
        ) : (
          <View className='w-full h-40 justify-center items-center'>
            <LottieView
              style={{
                width: 100,
                height: 100,
              }}
              source={require('../assets/images/splash_lottie.json')}
              autoPlay
              loop
            />
          </View>
        )}
        <Text className='p-2 text-base font-semibold font-libre'>
          {item.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

const HomeVideoHistory: React.FC<HomeVideoHistoryProps> = ({
  conversationHistory,
  refreshing,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [searchBy, setSearchBy] = useState<'title' | 'content'>('title');
  const [isFocused, setIsFocused] = useState(true);

  const searchOptions = useMemo(
    () => [
      { label: 'Search by Title', value: 'title' },
      { label: 'Search by Content', value: 'content' },
    ],
    [],
  );

  const sortOptions = useMemo(
    () => [
      { label: 'Newest First', value: 'newest' },
      { label: 'Oldest First', value: 'oldest' },
    ],
    [],
  );

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  const filteredAndSortedHistory = useMemo(() => {
    if (!isFocused) return [];

    let filtered = [...conversationHistory];

    if (searchQuery.trim()) {
      const searchLower = searchQuery.toLowerCase();
      filtered = filtered.filter((item) => {
        if (searchBy === 'title') {
          return item.title.toLowerCase().includes(searchLower);
        }
        return (
          item.content?.toLowerCase().includes(searchLower) ||
          item.title.toLowerCase().includes(searchLower)
        );
      });
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [conversationHistory, searchQuery, sortOrder, searchBy, isFocused]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'inactive' || nextAppState === 'background') {
        setSearchQuery('');
        setSortOrder('newest');
        setSearchBy('title');
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: any }) => <VideoCard item={item} />,
    [],
  );

  const keyExtractor = useCallback((item: any) => item.id, []);

  if (!isFocused) return null;

  return (
    <View className='flex-1'>
      <Text className='font-libre-bold text-3xl mb-2 px-4'>
        Your AI Journey
      </Text>

      <View className='px-4 mb-3'>
        <View className='flex-row items-center bg-gray-100 rounded-lg px-3 py-2'>
          <Ionicons name='search' size={20} color='#666' />
          <TextInput
            className='flex-1 ml-2 font-libre text-base'
            placeholder='Search your history...'
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name='close-circle' size={20} color='#666' />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View className='px-4 mb-3 flex-row justify-between items-center'>
        <Dropdown
          value={searchBy}
          onChange={setSearchBy}
          options={searchOptions}
          label='Search by'
        />
        <Dropdown
          value={sortOrder}
          onChange={setSortOrder}
          options={sortOptions}
          label='Sort by'
        />
      </View>

      <FlatList
        data={filteredAndSortedHistory}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={5}
        contentContainerStyle={{ padding: 10 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6c47ff']}
          />
        }
      />
    </View>
  );
};

export default React.memo(HomeVideoHistory);
