import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Shield, Settings } from 'lucide-react-native';
import { getServerUrl, setServerUrl } from '../services/api';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Constants from 'expo-constants';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

const isExpoGo = Constants.appOwnership === 'expo';

if (!isExpoGo) {
  try {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '123456789012-mockclientid.apps.googleusercontent.com',
      offlineAccess: true,
    });
  } catch (err) {
    console.warn('Google Sign-In configuration failed:', err);
  }
}

export default function LoginScreen({ navigation }: Props) {
  const { login, googleSignIn, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [serverUrl, setServerUrlInput] = useState('');

  useEffect(() => {
    async function loadUrl() {
      const url = await getServerUrl();
      setServerUrlInput(url);
    }
    loadUrl();
  }, []);

  const handleSaveUrl = async () => {
    if (!serverUrl) {
      Alert.alert('Error', 'Please enter a valid URL.');
      return;
    }
    try {
      await setServerUrl(serverUrl.trim());
      Alert.alert('Configuration Saved', 'System endpoint updated successfully.');
      setShowSettings(false);
    } catch (e) {
      Alert.alert('Error', 'Failed to save server URL.');
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      Alert.alert('Login Failed', e instanceof Error ? e.message : 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      if (isExpoGo) {
        // Expo Go simulated login
        setTimeout(async () => {
          try {
            const mockGoogleToken = 'mock_google_id_token_' + Math.floor(Math.random() * 100000);
            await googleSignIn(mockGoogleToken, {
              email: 'shadow_hunter@gmail.com',
              name: 'Sung Jinwoo'
            });
            setGoogleLoading(false);
          } catch (e) {
            Alert.alert('Google Sign-in Failed', e instanceof Error ? e.message : 'Failed to register google profile.');
            setGoogleLoading(false);
          }
        }, 1000);
        return;
      }

      // Standalone EAS build using native google-signin
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken || (response as any).idToken;
      
      if (!idToken) {
        throw new Error('Google Sign-In failed: No ID Token retrieved.');
      }
      
      await googleSignIn(idToken, {
        email: response.data?.user.email || '',
        name: response.data?.user.name || '',
      });
    } catch (e: any) {
      console.error(e);
      let errorMsg = 'An error occurred during authentication.';
      if (e.code === 'SIGN_IN_CANCELLED') {
        errorMsg = 'Sign in was cancelled.';
      } else if (e.code === 'IN_PROGRESS') {
        errorMsg = 'Sign in is already in progress.';
      }
      Alert.alert('Google Sign-in Failed', errorMsg);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Reset Failed', 'Please enter your email address first.');
      return;
    }
    setResetLoading(true);
    try {
      await resetPassword(email.trim());
      Alert.alert('System Response', 'Password reset instructions have been sent to your email.');
    } catch (e: any) {
      Alert.alert('Reset Failed', e instanceof Error ? e.message : 'Failed to send reset email.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <TouchableOpacity 
          style={styles.settingsButton} 
          onPress={() => setShowSettings(!showSettings)}
          activeOpacity={0.7}
        >
          <Settings size={22} color={showSettings ? "#a855f7" : "#00f0ff"} />
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.headerContainer}>
            <View style={styles.logoCircle}>
              <Shield size={44} color="#00f0ff" />
            </View>
            <Text style={styles.systemText}>SYSTEM ACCESS</Text>
            <Text style={styles.titleText}>Solo Leveling</Text>
            <Text style={styles.subtitleText}>LOG IN TO RE-AWAKEN YOUR POWERS</Text>
          </View>

          {showSettings && (
            <View style={styles.settingsCard}>
              <Text style={styles.settingsTitle}>SYSTEM ENDPOINT CONFIGURATION</Text>
              <Text style={styles.settingsDesc}>
                Configure the API address if the app fails to connect to the backend server.
                Ensure your device is on the same Wi-Fi network.
              </Text>
              <TextInput
                style={styles.settingsInput}
                value={serverUrl}
                onChangeText={setServerUrlInput}
                placeholder="e.g. http://192.168.1.100:8080"
                placeholderTextColor="rgba(255, 255, 255, 0.3)"
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.settingsSaveBtn} onPress={handleSaveUrl}>
                <Text style={styles.settingsSaveBtnText}>APPLY ADDRESS</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <TextInput
                style={styles.input}
                placeholder="hunter@system.com"
                placeholderTextColor="rgba(255, 255, 255, 0.3)"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={styles.label}>PASSWORD</Text>
                <TouchableOpacity onPress={handleForgotPassword} disabled={resetLoading}>
                  {resetLoading ? (
                    <ActivityIndicator size="small" color="#00f0ff" />
                  ) : (
                    <Text style={styles.forgotText}>FORGOT PASSWORD?</Text>
                  )}
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="rgba(255, 255, 255, 0.3)"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#0b0914" />
              ) : (
                <Text style={styles.buttonText}>AUTHENTICATE</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.googleButton} 
              onPress={handleGoogleSignIn} 
              disabled={googleLoading}
            >
              {googleLoading ? (
                <ActivityIndicator color="#00f0ff" />
              ) : (
                <Text style={styles.googleButtonText}>SIGN IN WITH GOOGLE</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>NEW RECRUIT? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>AWAKEN REGISTRATION</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0914',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.3)',
  },
  systemText: {
    color: '#00f0ff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 4,
    marginBottom: 6,
  },
  titleText: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  subtitleText: {
    color: '#a855f7',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 8,
  },
  formContainer: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: '#a855f7',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  forgotText: {
    color: '#00f0ff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#ffffff',
    fontSize: 15,
  },
  button: {
    backgroundColor: '#00f0ff',
    borderRadius: 6,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#00f0ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#0b0914',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
  googleButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#00f0ff',
    borderRadius: 6,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 14,
  },
  googleButtonText: {
    color: '#00f0ff',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1.5,
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 36,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 13,
  },
  registerLink: {
    color: '#00f0ff',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 1,
  },
  settingsButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 10 : 20,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: 'rgba(9, 7, 15, 0.6)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
  },
  settingsCard: {
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  settingsTitle: {
    color: '#00f0ff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  settingsDesc: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  settingsInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#ffffff',
    fontSize: 14,
    marginBottom: 12,
  },
  settingsSaveBtn: {
    backgroundColor: '#a855f7',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  settingsSaveBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 1.5,
  },
});
