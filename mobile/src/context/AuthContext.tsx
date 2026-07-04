import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { auth, db, IS_MOCK_FIREBASE } from '../services/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/api';
import { getFirebaseErrorMessage } from '../services/firebaseErrors';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  googleSignIn: (idToken: string, profile: { email: string; name: string }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (IS_MOCK_FIREBASE) {
      try {
        const storedUser = await AsyncStorage.getItem('@mock_current_user');
        if (storedUser) {
          setUser(JSON.parse(storedUser) as User);
        }
      } catch (e) {
        console.error('[AuthContext] Failed to refresh mock profile', e);
      }
      return;
    }

    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return;
    try {
      console.log(`[AuthContext] Refreshing profile for UID: ${firebaseUser.uid}`);
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setUser(userSnap.data() as User);
      }
    } catch (e) {
      console.error('[AuthContext] Failed to refresh user profile from Firestore', e);
    }
  };

  useEffect(() => {
    console.log(`[AuthContext] Firebase initialization state: isMock=${IS_MOCK_FIREBASE}`);
    if (IS_MOCK_FIREBASE) {
      const loadMockSession = async () => {
        setLoading(true);
        try {
          const storedUser = await AsyncStorage.getItem('@mock_current_user');
          if (storedUser) {
            setUser(JSON.parse(storedUser) as User);
            console.log('[AuthContext] Restored mock user session successfully.');
          }
        } catch (e) {
          console.error('[AuthContext] Failed to load mock session', e);
        } finally {
          setLoading(false);
        }
      };
      loadMockSession();
      return;
    }

    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log(`[AuthContext] Auth state changed. User authenticated: ${!!firebaseUser}`);
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          
          unsubscribeSnapshot = onSnapshot(userRef, (userDoc) => {
            if (userDoc.exists()) {
              const profile = userDoc.data() as User;
              setUser(profile);
              console.log(`[AuthContext] Real-time profile sync. User: ${profile.displayName || profile.email}`);
            } else {
              console.warn(`[AuthContext] User profile document not found in Firestore for UID: ${firebaseUser.uid}`);
            }
            setLoading(false);
          }, (err) => {
            console.error(`[AuthContext] Firestore onSnapshot listener error:`, err);
            setLoading(false);
          });
        } catch (e) {
          console.error('[AuthContext] Error initializing profile listener', e);
          setLoading(false);
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    setUser,
    refreshProfile,
    login: async (email, password) => {
      console.log(`[AuthContext] Initiating login flow for: ${email}`);
      try {
        if (IS_MOCK_FIREBASE) {
          const usersDbStr = await AsyncStorage.getItem('@mock_users_db');
          const usersDb = usersDbStr ? JSON.parse(usersDbStr) : {};
          
          const storedProfile = usersDb[email.toLowerCase()];
          if (!storedProfile || storedProfile.simulatedPassword !== password) {
            throw new Error('Authentication Failed: Invalid email or password.');
          }
          
          await AsyncStorage.setItem('@mock_current_user', JSON.stringify(storedProfile));
          setUser(storedProfile);
          console.log(`[AuthContext] Mock login success for: ${email}`);
          return;
        }

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        console.log(`[AuthContext] Firebase Auth authenticated UID: ${firebaseUser.uid}`);
        
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUser(userSnap.data() as User);
          console.log(`[AuthContext] Firestore profile loaded successfully.`);
        } else {
          console.log(`[AuthContext] Firestore profile missing. Auto-generating default profile...`);
          const newProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || email,
            displayName: email.split('@')[0],
            level: 1,
            xp: 0,
            coins: 10,
            streak: 0,
            createdAt: new Date().toISOString(),
            id: Math.floor(Math.random() * 10000000),
            username: email.split('@')[0],
            role: 'USER',
            nextLevelXp: 100,
            statPoints: 0,
            rank: 'E',
            currentStreak: 0,
            weeklyStreak: 0,
            monthlyStreak: 0,
            joinedAt: new Date().toISOString(),
            stats: {
              strength: 10,
              discipline: 10,
              intelligence: 10,
              health: 10,
              focus: 10,
            }
          };
          await setDoc(userRef, newProfile);
          setUser(newProfile as User);
          console.log(`[AuthContext] Default profile generated and saved.`);
        }
      } catch (e: any) {
        const readableMsg = getFirebaseErrorMessage(e);
        console.error(`[AuthContext] Login Error: code=${e.code}, msg=${readableMsg}`);
        throw new Error(readableMsg);
      }
    },
    register: async (username, email, password) => {
      console.log(`[AuthContext] Initiating registration flow for: ${username} (${email})`);
      try {
        if (IS_MOCK_FIREBASE) {
          const usersDbStr = await AsyncStorage.getItem('@mock_users_db');
          const usersDb = usersDbStr ? JSON.parse(usersDbStr) : {};
          
          if (usersDb[email.toLowerCase()]) {
            throw new Error('Registration Failed: Account already exists with this email.');
          }
          
          const newProfile: User = {
            id: Math.floor(Math.random() * 10000000),
            username,
            email,
            role: 'USER',
            level: 1,
            xp: 0,
            nextLevelXp: 100,
            statPoints: 0,
            coins: 10,
            rank: 'E',
            currentStreak: 1,
            weeklyStreak: 1,
            monthlyStreak: 1,
            joinedAt: new Date().toISOString(),
            stats: {
              strength: 10,
              discipline: 10,
              intelligence: 10,
              health: 10,
              focus: 10,
            }
          };
          (newProfile as any).uid = String(newProfile.id);
          (newProfile as any).displayName = username;
          (newProfile as any).streak = 1;
          (newProfile as any).createdAt = newProfile.joinedAt;
          (newProfile as any).simulatedPassword = password;
          
          usersDb[email.toLowerCase()] = newProfile;
          await AsyncStorage.setItem('@mock_users_db', JSON.stringify(usersDb));
          await AsyncStorage.setItem('@mock_current_user', JSON.stringify(newProfile));
          setUser(newProfile);
          console.log(`[AuthContext] Mock registration success for: ${email}`);
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        console.log(`[AuthContext] Firebase Auth user created UID: ${firebaseUser.uid}`);
        
        const newProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || email,
          displayName: username,
          level: 1,
          xp: 0,
          coins: 10,
          streak: 0,
          createdAt: new Date().toISOString(),
          id: Math.floor(Math.random() * 10000000),
          username,
          role: 'USER',
          nextLevelXp: 100,
          statPoints: 0,
          rank: 'E',
          currentStreak: 0,
          weeklyStreak: 0,
          monthlyStreak: 0,
          joinedAt: new Date().toISOString(),
          stats: {
            strength: 10,
            discipline: 10,
            intelligence: 10,
            health: 10,
            focus: 10,
          }
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
        setUser(newProfile as User);
        console.log(`[AuthContext] User profile documents set in Firestore.`);
      } catch (e: any) {
        const readableMsg = getFirebaseErrorMessage(e);
        console.error(`[AuthContext] Registration Error: code=${e.code}, msg=${readableMsg}`);
        throw new Error(readableMsg);
      }
    },
    googleSignIn: async (idToken, profile) => {
      console.log(`[AuthContext] Initiating Google sign-in flow for: ${profile.email}`);
      try {
        if (IS_MOCK_FIREBASE) {
          const simulatedPassword = `GoogleOauth_${idToken.substring(0, 15)}`;
          try {
            const usersDbStr = await AsyncStorage.getItem('@mock_users_db');
            const usersDb = usersDbStr ? JSON.parse(usersDbStr) : {};
            const storedProfile = usersDb[profile.email.toLowerCase()];
            
            if (!storedProfile) throw new Error('Create user profile');
            
            await AsyncStorage.setItem('@mock_current_user', JSON.stringify(storedProfile));
            setUser(storedProfile);
          } catch (e) {
            const newProfile: User = {
              id: Math.floor(Math.random() * 10000000),
              username: profile.name.replace(/\s+/g, '_').toLowerCase() + '_' + Math.floor(Math.random() * 1000),
              email: profile.email,
              role: 'USER',
              level: 1,
              xp: 0,
              nextLevelXp: 100,
              statPoints: 0,
              coins: 10,
              rank: 'E',
              currentStreak: 1,
              weeklyStreak: 1,
              monthlyStreak: 1,
              joinedAt: new Date().toISOString(),
              stats: {
                strength: 10,
                discipline: 10,
                intelligence: 10,
                health: 10,
                focus: 10,
              }
            };
            (newProfile as any).uid = String(newProfile.id);
            (newProfile as any).displayName = profile.name;
            (newProfile as any).streak = 1;
            (newProfile as any).createdAt = newProfile.joinedAt;
            (newProfile as any).simulatedPassword = simulatedPassword;
            
            const usersDbStr = await AsyncStorage.getItem('@mock_users_db');
            const usersDb = usersDbStr ? JSON.parse(usersDbStr) : {};
            usersDb[profile.email.toLowerCase()] = newProfile;
            
            await AsyncStorage.setItem('@mock_users_db', JSON.stringify(usersDb));
            await AsyncStorage.setItem('@mock_current_user', JSON.stringify(newProfile));
            setUser(newProfile);
          }
          console.log(`[AuthContext] Mock Google sign-in success.`);
          return;
        }

        const credential = GoogleAuthProvider.credential(idToken);
        const userCredential = await signInWithCredential(auth, credential);
        const firebaseUser = userCredential.user;
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUser(userSnap.data() as User);
        } else {
          // If profile doesn't exist, create default
          const newProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || profile.email,
            displayName: firebaseUser.displayName || profile.name,
            level: 1,
            xp: 0,
            coins: 10,
            streak: 0,
            createdAt: new Date().toISOString(),
            id: Math.floor(Math.random() * 10000000),
            username: (firebaseUser.displayName || profile.name).replace(/\s+/g, '_').toLowerCase() + '_' + Math.floor(Math.random() * 1000),
            role: 'USER',
            nextLevelXp: 100,
            statPoints: 0,
            rank: 'E',
            currentStreak: 0,
            weeklyStreak: 0,
            monthlyStreak: 0,
            joinedAt: new Date().toISOString(),
            stats: {
              strength: 10,
              discipline: 10,
              intelligence: 10,
              health: 10,
              focus: 10,
            }
          };
          await setDoc(userRef, newProfile);
          setUser(newProfile as User);
        }
        console.log(`[AuthContext] Firebase Google sign-in success.`);
      } catch (e: any) {
        const readableMsg = getFirebaseErrorMessage(e);
        console.error(`[AuthContext] Google Sign-In Error: code=${e.code}, msg=${readableMsg}`);
        throw new Error(readableMsg);
      }
    },
    resetPassword: async (email) => {
      console.log(`[AuthContext] Initiating password reset for: ${email}`);
      if (IS_MOCK_FIREBASE) {
        console.log(`[AuthContext] Simulated password reset email sent to: ${email}`);
        return;
      }
      try {
        await sendPasswordResetEmail(auth, email);
        console.log(`[AuthContext] Real password reset email sent to: ${email}`);
      } catch (e: any) {
        const readableMsg = getFirebaseErrorMessage(e);
        console.error(`[AuthContext] Reset Password Error: code=${e.code}, msg=${readableMsg}`);
        throw new Error(readableMsg);
      }
    },
    logout: async () => {
      console.log('[AuthContext] Initiating logout sequence.');
      if (IS_MOCK_FIREBASE) {
        await AsyncStorage.removeItem('@mock_current_user');
        setUser(null);
        return;
      }
      await signOut(auth);
      setUser(null);
    },
  }), [loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
