import { useSignIn } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function ForgotPassword() {
  const { signIn } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSendResetCode = async () => {
    try {
      setLoading(true);
      await signIn?.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      });
      setCodeSent(true);
      alert('Reset code sent to your email');
    } catch (err: any) {
      alert(err.errors?.[0]?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      setLoading(true);
      const result = await signIn?.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code,
        password: newPassword,
      });

      if (result?.status === 'complete') {
        alert('Password reset successfully');
        router.replace('/sign-in');
      }
    } catch (err: any) {
      alert(err.errors?.[0]?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className='flex-1 items-center justify-center bg-white p-4'>
      <Text className='text-2xl font-bold mb-6'>Reset Password</Text>

      {!codeSent ? (
        <>
          <TextInput
            autoCapitalize='none'
            value={email}
            placeholder='Enter your email'
            onChangeText={setEmail}
            className='border-2 border-gray-300 rounded-md p-2 w-full mb-4 text-black'
          />
          <TouchableOpacity
            onPress={handleSendResetCode}
            disabled={loading}
            className='bg-blue-500 p-3 w-full rounded-md items-center justify-center'
          >
            {loading ? (
              <ActivityIndicator color='white' />
            ) : (
              <Text className='text-white font-semibold'>Send Reset Code</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            value={code}
            placeholder='Enter reset code'
            onChangeText={setCode}
            className='border-2 border-gray-300 rounded-md p-2 w-full mb-4 text-black'
          />
          <TextInput
            value={newPassword}
            placeholder='Enter new password'
            onChangeText={setNewPassword}
            secureTextEntry
            className='border-2 border-gray-300 rounded-md p-2 w-full mb-4 text-black'
          />
          <TouchableOpacity
            onPress={handleResetPassword}
            disabled={loading}
            className='bg-blue-500 p-3 w-full rounded-md items-center justify-center'
          >
            {loading ? (
              <ActivityIndicator color='white' />
            ) : (
              <Text className='text-white font-semibold'>Reset Password</Text>
            )}
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity onPress={() => router.back()} className='mt-4'>
        <Text className='text-blue-500'>Back to Sign In</Text>
      </TouchableOpacity>
    </View>
  );
}
