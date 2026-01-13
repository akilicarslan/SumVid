import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Pressable } from 'react-native';

export const LogoutButton = () => {
  const { signOut } = useAuth();

  const doLogout = () => {
    signOut();
  };

  return (
    <Pressable onPress={doLogout} style={{ marginRight: 10 }}>
      <Ionicons name='log-out-outline' size={24} color='#000' />
    </Pressable>
  );
};

const TabsPage = () => {
  const { isSignedIn } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
      }}
    >
      <Tabs.Screen
        name='home'
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='home-outline' size={size} color={color} />
          ),
          tabBarLabel: 'Home',
          tabBarLabelStyle: {
            fontFamily: 'LibreBaskerville-Regular',
            fontSize: 12,
          },
        }}
        redirect={!isSignedIn}
      />
      <Tabs.Screen
        name='search'
        options={{
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='search-outline' size={size} color={color} />
          ),
          tabBarLabel: 'Search',
          tabBarLabelStyle: {
            fontFamily: 'LibreBaskerville-Regular',
            fontSize: 12,
          },
        }}
        redirect={!isSignedIn}
      />
      <Tabs.Screen
        name='history'
        options={{
          href: null,
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='time-outline' size={size} color={color} />
          ),
          tabBarLabel: 'History',
        }}
        redirect={!isSignedIn}
      />
      <Tabs.Screen
        name='watch'
        options={{
          href: null,
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='play-outline' size={size} color={color} />
          ),
          tabBarLabel: 'Watch',
        }}
        redirect={!isSignedIn}
      />
      <Tabs.Screen
        name='profile'
        options={{
          headerTitle: '',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='person-outline' size={size} color={color} />
          ),
          tabBarLabel: 'My Profile',
          tabBarLabelStyle: {
            fontFamily: 'LibreBaskerville-Regular',
            fontSize: 12,
          },
          headerRight: () => <LogoutButton />,
        }}
        redirect={!isSignedIn}
      />
      <Tabs.Screen
        name='edit'
        options={{
          href: null,
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name='create-outline' size={size} color={color} />
          ),
          tabBarLabel: 'Edit',
        }}
        redirect={!isSignedIn}
      />
      <Tabs.Screen
        name='videoAnalysis'
        options={{
          headerShown: false,
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name='results'
        options={{
          headerShown: false,
          href: null,
          // tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
};

export default TabsPage;
