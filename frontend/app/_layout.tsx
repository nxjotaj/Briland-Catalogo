import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { useIconFonts } from '@/src/hooks/use-icon-fonts';
import { StatusBar } from 'expo-status-bar';

SplashScreen.preventAutoHideAsync();

const FONT_LOAD_MAX_MS = 2000;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useIconFonts();
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      setAppReady(true);
      return;
    }

    const timer = setTimeout(() => setAppReady(true), FONT_LOAD_MAX_MS);
    return () => clearTimeout(timer);
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (appReady) {
      SplashScreen.hideAsync();
    }
  }, [appReady]);

  if (!appReady) {
    return null;
  }

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="home" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="auth/forgot-password" />
        <Stack.Screen name="products/search" />
        <Stack.Screen name="products/[id]" />
        <Stack.Screen name="products/categories" />
        <Stack.Screen name="products/clearance" />
        <Stack.Screen name="contact" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="admin/dashboard" />
        <Stack.Screen name="admin/products/index" />
        <Stack.Screen name="admin/products/[id]" />
        <Stack.Screen name="admin/categories/index" />
        <Stack.Screen name="admin/users" />
      </Stack>
    </AuthProvider>
  );
}
