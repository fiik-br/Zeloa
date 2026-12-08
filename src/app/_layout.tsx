import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { initializeDatabase } from '@/db/client';
import { UpdateBanner } from '@/components/features/app-update/UpdateBanner';
import { useProfile } from '@/hooks/use-profile';
import { useUiStore } from '@/store/ui-store';
import { useUpdateStore } from '@/store/update-store';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hide();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SQLiteProvider
      databaseName="zeloa.db"
      onInit={async (database) => {
        await initializeDatabase(database);
      }}
    >
      <RootContent />
    </SQLiteProvider>
  );
}

function RootContent() {
  const { scheme, colors } = useTheme();
  const baseTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  // Verificação silenciosa de atualização ao abrir o app (uma vez por sessão).
  useEffect(() => {
    void useUpdateStore.getState().check();
  }, []);

  return (
    <ThemeProvider
      value={{
        ...baseTheme,
        dark: scheme === 'dark',
        colors: {
          ...baseTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          notification: colors.error,
        },
      }}
    >
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <OnboardingGate>
        <Stack screenOptions={{ headerShown: false, contentStyle: styles.content }}>
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </OnboardingGate>
      <UpdateBanner />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({ content: { flex: 1 } });

function OnboardingGate({ children }: { children: ReactNode }) {
  const { profile, loading } = useProfile();
  const routed = useRef(false);
  const setThemeMode = useUiStore((state) => state.setThemeMode);

  useEffect(() => {
    if (profile?.theme) setThemeMode(profile.theme);
  }, [profile?.theme, setThemeMode]);

  useEffect(() => {
    if (loading || routed.current) return;
    routed.current = true;
    if (!profile?.onboardingDone) router.replace('/(onboarding)');
  }, [loading, profile]);

  return children;
}
