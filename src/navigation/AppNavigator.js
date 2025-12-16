import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import PlayerScreen from '../screens/PlayerScreen';
import UploadScreen from '../screens/UploadScreen';
import AdminScreen from '../screens/AdminScreen';
import PlaylistGeneratorScreen from '../screens/PlaylistGeneratorScreen';
import AuthScreen from '../screens/AuthScreen';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0b0f1c',
    primary: '#6ee7ff',
    card: '#0f172a',
    text: '#e2e8f0',
    border: '#1e293b',
  },
};

const AppTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: '#0f172a', borderTopColor: '#1e293b' },
      tabBarActiveTintColor: '#6ee7ff',
      tabBarInactiveTintColor: '#94a3b8',
      tabBarIcon: ({ color, size }) => {
        const icons = {
          Home: 'home',
          Player: 'play-circle',
          Upload: 'cloud-upload',
          Admin: 'shield-checkmark',
          'AI Playlists': 'sparkles',
        };
        const name = icons[route.name] || 'ellipse';
        return <Ionicons name={name} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Player" component={PlayerScreen} />
    <Tab.Screen name="Upload" component={UploadScreen} />
    <Tab.Screen name="AI Playlists" component={PlaylistGeneratorScreen} />
    <Tab.Screen name="Admin" component={AdminScreen} />
  </Tab.Navigator>
);

export default function AppNavigator() {
  const { session } = useAuth();
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <Stack.Screen name="Tabs" component={AppTabs} />
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

