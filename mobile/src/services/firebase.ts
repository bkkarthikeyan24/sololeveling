import { initializeApp, getApp, getApps } from 'firebase/app';
// @ts-ignore
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration. Standard Expo environment variable bindings.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyFakeKeyPlaceholderHere",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "solo-leveling-fake.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "solo-leveling-fake",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "solo-leveling-fake.appspot.com",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:123456789012:web:abcd1234efgh5678"
};

// Robust check to determine if we should fall back to mock data
export const IS_MOCK_FIREBASE = 
  !firebaseConfig.apiKey || 
  firebaseConfig.apiKey === "AIzaSyFakeKeyPlaceholderHere" || 
  firebaseConfig.apiKey === "undefined" || 
  firebaseConfig.apiKey.trim() === "" ||
  !firebaseConfig.apiKey.startsWith("AIzaSy");

// Initialize Firebase App using singleton pattern
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Auth using singleton pattern
let auth: any;
try {
  auth = getAuth(app);
} catch (e) {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

// Initialize Cloud Firestore using singleton pattern
let db: any;
try {
  db = getFirestore(app);
} catch (e) {
  db = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
  });
}

export { app, auth, db };
