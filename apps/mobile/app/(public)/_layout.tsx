import { Stack } from 'expo-router';
import React from 'react';

const PublicLayout = () => {
  return (
    <Stack
      screenOptions={{
        headerStyle: {},
        headerTintColor: 'black',
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Screen
        name='sign-in'
        options={{
          headerShown: false,
        }}
      ></Stack.Screen>
      <Stack.Screen
        name='sign-up'
        options={{
          headerTitle: 'Create Your Account',
        }}
      ></Stack.Screen>
      <Stack.Screen
        name='reset'
        options={{
          headerTitle: 'Reset Your Password',
        }}
      ></Stack.Screen>
    </Stack>
  );
};

export default PublicLayout;
