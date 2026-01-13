import { useUser } from '@clerk/clerk-expo';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Profile = () => {
  const { user } = useUser();

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <View className='absolute top-0 left-0 px-5 py-3'>
        <Text className='font-libre-bold text-3xl'>Profile</Text>
      </View>

      <ScrollView className='px-5'>
        <View className='items-center mb-8'>
          <Image
            source={{ uri: user?.imageUrl }}
            className='w-[120px] h-[120px] rounded-full mb-4'
          />
          <Text className='font-libre-bold text-2xl mb-2'>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text className='font-libre text-gray-500 text-base'>
            {user?.primaryEmailAddress?.emailAddress}
          </Text>
        </View>

        <View className='bg-gray-50 rounded-xl p-4'>
          <InfoItem
            label='Email'
            value={user?.emailAddresses[0].emailAddress || 'Not set'}
          />
          <InfoItem
            label='Email Status'
            value={
              user?.primaryEmailAddress?.verification.status || 'Not verified'
            }
          />
          <InfoItem
            label='Created At'
            value={new Date(user?.createdAt || '').toLocaleDateString()}
          />
          <InfoItem
            label='Last Updated'
            value={new Date(user?.updatedAt || '').toLocaleDateString()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <View className='flex-row justify-between py-3 border-b border-gray-200'>
    <Text className='font-libre text-gray-500 text-base'>{label}</Text>
    <Text className='font-libre-bold text-base'>{value}</Text>
  </View>
);

export default Profile;
