import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import LoginScreen from './src/screens/LoginScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import { getMe } from './src/api/auth';
import { STORAGE_KEY } from './src/config/constants';
import type { User } from './src/types';

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';
const TRACKING_ACTIVE_KEY = 'tracking_active';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore auth + tracking state on app open
  useEffect(() => {
    (async () => {
      try {
        const savedToken = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
        const savedUser = await SecureStore.getItemAsync(AUTH_USER_KEY);

        if (savedToken && savedUser) {
          // Verify token is still valid
          const data = await getMe(savedToken);
          if (data.ok && data.user) {
            setToken(savedToken);
            setUser(data.user);
          } else {
            // Token expired — clear stored auth
            await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
            await SecureStore.deleteItemAsync(AUTH_USER_KEY);
          }
        }
      } catch {
        // Network error — still use cached user so tracking continues offline
        try {
          const savedToken = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
          const savedUser = await SecureStore.getItemAsync(AUTH_USER_KEY);
          if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser) as User);
          }
        } catch {}
      }
      setLoading(false);
    })();
  }, []);

  // Handle login/register success
  const handleAuth = async (newToken: string, newUser: User): Promise<void> => {
    setToken(newToken);
    setUser(newUser);
    await SecureStore.setItemAsync(AUTH_TOKEN_KEY, newToken);
    await SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(newUser));
  };

  // Handle logout
  const handleLogout = async (): Promise<void> => {
    setUser(null);
    setToken(null);
    await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(AUTH_USER_KEY);
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    await SecureStore.deleteItemAsync(TRACKING_ACTIVE_KEY);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  if (!user) return <LoginScreen onAuth={handleAuth} />;
  return <TrackingScreen user={user} onLogout={handleLogout} />;
}
