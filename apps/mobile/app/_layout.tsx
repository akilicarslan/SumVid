import SplashScreen from '@/components/SplashScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ClerkLoaded, ClerkProvider, useAuth } from '@clerk/clerk-expo';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Slot, useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import 'react-native-reanimated';
import { AppProvider } from '../context/AppContext';
import '../global.css';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error(
    'Missing Publishable Key. Please set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env',
  );
}

const tokenCache = {
  async getToken(key: string) {
    try {
      const item = await SecureStore.getItemAsync(key);
      return item;
    } catch (error) {
      console.error('SecureStore get item error: ', error);
      await SecureStore.deleteItemAsync(key);
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      return SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [showSplash, setShowSplash] = useState(true);
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    LibreBaskerville400: require('../node_modules/@expo-google-fonts/libre-baskerville/LibreBaskerville_400Regular.ttf'),
    LibreBaskerville700: require('../node_modules/@expo-google-fonts/libre-baskerville/LibreBaskerville_700Bold.ttf'),
    LibreBaskerville400Italic: require('../node_modules/@expo-google-fonts/libre-baskerville/LibreBaskerville_400Regular_Italic.ttf'),
  });

  const handleAnimationFinish = useCallback(() => {
    setTimeout(() => {
      setShowSplash(false);
    }, 2000);
  }, []);

  if (!loaded) {
    return null;
  }

  if (showSplash) {
    return <SplashScreen onAnimationFinish={handleAnimationFinish} />;
  }

  const InitialLayout = () => {
    const { isLoaded, isSignedIn } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
      if (!isLoaded) return;

      const inTabsGroup = segments[0] === '(auth)';

      if (isSignedIn && !inTabsGroup) {
        router.replace('/home');
      } else if (!isSignedIn) {
        router.replace('/sign-in');
      }
    }, [isSignedIn]);

    return <Slot />;
  };

  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ClerkLoaded>
        <AppProvider>
          <ThemeProvider
            value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
          >
            <View style={styles.container}>
              <InitialLayout />
            </View>
          </ThemeProvider>
        </AppProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
