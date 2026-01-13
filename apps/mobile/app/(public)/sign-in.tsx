import { useSignIn } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function Page() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState('');
  const [password, setPassword] = React.useState('');

  const onSignInPress = React.useCallback(async () => {
    if (!isLoaded) {
      return;
    }

    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      if (signInAttempt.status === 'complete') {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace('/');
      } else {
        setPassword('');
        alert('Sign in failed. Please check your credentials.');
      }
    } catch (err: any) {
      setPassword('');
      alert('Invalid email or password');
      console.error(JSON.stringify(err, null, 2));
    }
  }, [isLoaded, emailAddress, password]);

  return (
    <View className='flex-1 items-center justify-center bg-white'>
      <Text className='text-2xl font-bold mb-4'>Sign In</Text>
      <TextInput
        autoCapitalize='none'
        value={emailAddress}
        placeholder='Email...'
        onChangeText={(emailAddress) => setEmailAddress(emailAddress)}
        className='border-2 border-gray-300 rounded-md p-2 w-3/4 mb-4 text-black'
      />
      <TextInput
        value={password}
        placeholder='Password...'
        secureTextEntry={true}
        onChangeText={(password) => setPassword(password)}
        className='border-2 border-gray-300 rounded-md p-2 w-3/4 mb-4 text-black'
      />

      <TouchableOpacity
        onPress={onSignInPress}
        className='bg-blue-500 p-2 w-3/4 mb-4 rounded-md items-center justify-center'
      >
        <Text className='text-white'>Sign In</Text>
      </TouchableOpacity>

      <Link href='/forgot-password' asChild>
        <TouchableOpacity className='mb-4'>
          <Text className='text-blue-500'>Forgot Password?</Text>
        </TouchableOpacity>
      </Link>

      <View className='flex flex-row items-center justify-center'>
        <Text className='mr-2'>Don't have an account?</Text>
        <Link href='/sign-up'>
          <Text className='text-blue-500'>Sign up</Text>
        </Link>
      </View>
    </View>
  );
}
