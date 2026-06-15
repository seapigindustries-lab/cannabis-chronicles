import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect, useState, useMemo } from 'react';
import { View, ActivityIndicator, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { initDatabase, seedSampleData } from './src/services/database';
import { ThemeProvider, useTheme } from './src/contexts/themeContext';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { isPinEnabled } from './src/services/auth';
import { HomeIcon, StrainsIcon, ReviewsIcon, JournalIcon, SettingsIcon } from './src/assets/icons';
import HomeScreen from './src/screens/Home';
import StrainsScreen from './src/screens/Strains';
import ReviewsScreen from './src/screens/Reviews';
import JournalScreen from './src/screens/Journal';
import SettingsScreen from './src/screens/Settings';
import LockScreen from './src/screens/Lock';
import { ThemeColors, ThemeVariant } from './src/constants/theme';

const Tab = createBottomTabNavigator();

const createNavigationTheme = (colors: ThemeColors, variant: ThemeVariant) => ({
  ...(variant === 'dark' ? DarkTheme : DefaultTheme),
  colors: {
    ...(variant === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
});

const getAppStyles = (colors: ThemeColors) => {
  return StyleSheet.create({
    loading: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 16,
      fontSize: 16,
    },
    error: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    errorTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    errorText: {
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 24,
    },
    retryButton: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
    },
    retryText: {
      fontSize: 16,
      fontWeight: '600',
    },
  });
};

const initApp = async (setReady: (value: boolean) => void, setError: (error: string | null) => void, setIsLocked: (value: boolean) => void) => {
  try {
    setError(null);
    const pinEnabled = await isPinEnabled();
    setIsLocked(pinEnabled);
    await initDatabase();
    await seedSampleData();
    setReady(true);
  } catch (e) {
    setError(e instanceof Error ? e.message : 'Failed to initialize database');
  }
};

function AppContent() {
  const { colors, variant } = useTheme();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(true);

  const navigationTheme = useMemo(() => createNavigationTheme(colors, variant), [colors, variant]);
  const styles = getAppStyles(colors);

  const handleUnlock = () => {
    setIsLocked(false);
  };

  useEffect(() => {
    initApp(setReady, setError, setIsLocked);
  }, []);

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={[styles.errorTitle, { color: colors.error }]}>Something went wrong</Text>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error}</Text>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={() => initApp(setReady, setError, setIsLocked)}>
          <Text style={[styles.retryText, { color: colors.text }]}>Tap to retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading...</Text>
      </View>
    );
  }

  if (isLocked) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSecondary,
          }}
        >
          <Tab.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ tabBarIcon: ({ color }) => <HomeIcon size={24} color={color} /> }}
          />
          <Tab.Screen 
            name="Strains" 
            component={StrainsScreen}
            options={{ tabBarIcon: ({ color }) => <StrainsIcon size={24} color={color} /> }}
          />
          <Tab.Screen 
            name="Reviews" 
            component={ReviewsScreen}
            options={{ tabBarIcon: ({ color }) => <ReviewsIcon size={24} color={color} /> }}
          />
          <Tab.Screen 
            name="Journal" 
            component={JournalScreen}
            options={{ tabBarIcon: ({ color }) => <JournalIcon size={24} color={color} /> }}
          />
          <Tab.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{ tabBarIcon: ({ color }) => <SettingsIcon size={24} color={color} /> }}
          />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style={variant === 'dark' ? 'light' : 'dark'} />
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </ErrorBoundary>
  );
}