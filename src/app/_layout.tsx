import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { ThemeProvider, useTheme } from "@/lib/theme";
import { AuthProvider, useAuth } from "@/lib/auth";
import { initSoundEngine } from "@/lib/sound";
import {
  getNotificationsEnabledPref,
  initNotificationHandler,
  requestNotificationPermission,
  scheduleSundayTestReminder,
} from "@/lib/notifications";
import { GyavuLogo } from "@/components/ui/GyavuLogo";

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    initSoundEngine();
    initNotificationHandler();
    (async () => {
      const enabled = await getNotificationsEnabledPref();
      if (enabled) {
        const granted = await requestNotificationPermission();
        if (granted) {
          await scheduleSundayTestReminder();
        }
      }
    })();
  }, [isAuthenticated]);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "fade_from_bottom",
        }}
      />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.splashLoader}>
        <GyavuLogo height={38} forceDark={false} />
        <ActivityIndicator size="small" color="#00B79E" style={{ marginTop: 18 }} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flexOne}>
      <SafeAreaProvider>
        <ThemeProvider initialMode="light">
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  splashLoader: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
});
