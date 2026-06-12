import { type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { CruiseProvider } from '../src/hooks/useCruise';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';

function RootLayoutNav() {
  const { darkMode, colors } = useTheme();

  return (
    <>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

function AppProviders({ children }: { children: ReactNode }) {
  if (Platform.OS === 'web') {
    return (
      <View style={webStyles.root}>
        {children}
      </View>
    );
  }

  return <GestureHandlerRootView style={{ flex: 1 }}>{children}</GestureHandlerRootView>;
}

export default function RootLayout() {
  return (
    <AppProviders>
      <ThemeProvider>
        <CruiseProvider>
          <RootLayoutNav />
        </CruiseProvider>
      </ThemeProvider>
    </AppProviders>
  );
}

const webStyles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: '100vh' as unknown as number,
    width: '100%',
  },
});
