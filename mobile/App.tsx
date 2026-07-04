import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './src/context/AuthContext';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import DailyQuestsScreen from './src/screens/DailyQuestsScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import CodingScreen from './src/screens/CodingScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Icons
import { Shield, ScrollText, Dumbbell, Code, User } from 'lucide-react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const customTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0b0914',
    card: '#09070f',
    text: '#ffffff',
    border: 'rgba(255, 255, 255, 0.1)',
  },
};

function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: '#09070f',
          borderBottomWidth: 1,
          borderBottomColor: 'rgba(255, 255, 255, 0.08)',
        },
        headerTitleStyle: {
          color: '#ffffff',
          fontWeight: '900',
          letterSpacing: 2,
          fontSize: 18,
        },
        headerTitleAlign: 'center',
        tabBarActiveTintColor: '#00f0ff',
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.4)',
        tabBarStyle: {
          backgroundColor: '#09070f',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.08)',
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: 'bold',
        },
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') {
            return <Shield size={size - 2} color={color} />;
          } else if (route.name === 'Daily Quests') {
            return <ScrollText size={size - 2} color={color} />;
          } else if (route.name === 'Workout') {
            return <Dumbbell size={size - 2} color={color} />;
          } else if (route.name === 'Coding') {
            return <Code size={size - 2} color={color} />;
          } else if (route.name === 'Profile') {
            return <User size={size - 2} color={color} />;
          }
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'DASHBOARD' }} />
      <Tab.Screen name="Daily Quests" component={DailyQuestsScreen} options={{ title: 'DAILY REGISTRY' }} />
      <Tab.Screen name="Workout" component={WorkoutScreen} options={{ title: 'WORKOUT TRAINING' }} />
      <Tab.Screen name="Coding" component={CodingScreen} options={{ title: 'CODING GATE' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'HUNTER PROFILE' }} />
    </Tab.Navigator>
  );
}

function NavigationWrapper() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00f0ff" />
        <Text style={styles.loadingText}>BOOTSTRAPPING SYSTEM STATE...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer theme={customTheme}>
      {user ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <View style={{ flex: 1, backgroundColor: '#0b0914' }}>
        <StatusBar style="light" />
        <NavigationWrapper />
      </View>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0b0914',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#00f0ff',
    fontWeight: 'bold',
    marginTop: 16,
    fontSize: 12,
    letterSpacing: 2,
  },
});
