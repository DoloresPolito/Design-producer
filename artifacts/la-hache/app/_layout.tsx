import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppProvider } from "@/context/AppContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="actividad/nueva" options={{ presentation: "modal" }} />
      <Stack.Screen name="stock/editar" />
      <Stack.Screen name="stock/tu-stock" />
      <Stack.Screen name="stock/movimientos" />
      <Stack.Screen name="historial/[canchaId]" />
      <Stack.Screen name="historial/lluvia" />
      <Stack.Screen name="historial/uso" />
      <Stack.Screen name="historial/comparacion" />
      <Stack.Screen name="reportes" />
      <Stack.Screen name="menu/organizacion" />
      <Stack.Screen name="menu/organizacion/informacion" />
      <Stack.Screen name="menu/organizacion/personaliza" />
      <Stack.Screen name="menu/organizacion/espacios" />
      <Stack.Screen name="menu/organizacion/editar-sector" />
      <Stack.Screen name="menu/usuarios" />
      <Stack.Screen name="menu/usuarios/roles" />
      <Stack.Screen name="menu/usuarios/aprobacion" />
      <Stack.Screen name="menu/stock" />
      <Stack.Screen name="menu/cuenta" />
      <Stack.Screen name="menu/cuenta/editar-perfil" />
      <Stack.Screen name="menu/cuenta/notificaciones" />
      <Stack.Screen name="menu/cuenta/organizaciones" />
      <Stack.Screen name="menu/cuenta/idioma" />
      <Stack.Screen name="menu/acerca" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AppProvider>
            <GestureHandlerRootView>
              <KeyboardProvider>
                <RootLayoutNav />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </AppProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
