import React from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { useIconFonts } from '@/src/hooks/use-icon-fonts';
import { StatusBar } from 'expo-status-bar';

// Keep the native splash visible from cold start until icon fonts register.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useIconFonts();

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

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
