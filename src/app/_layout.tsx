import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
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
import { AuthProvider } from "@/lib/auth";
import { initSoundEngine } from "@/lib/sound";
import {
  getNotificationsEnabledPref,
  initNotificationHandler,
  requestNotificationPermission,
  scheduleSundayTestReminder,
} from "@/lib/notifications";
import { GyavuLogo } from "@/components/ui/GyavuLogo";

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error ?? "Unexpected error"),
    };
  }

  componentDidCatch(error: unknown) {
    console.warn("[GYAVU ErrorBoundary]", error);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>GYAVU recovered from an error</Text>
          <Text style={styles.errorMessage}>{this.state.message}</Text>
          <Pressable onPress={this.handleRetry} style={styles.retryButton}>
            <Text style={styles.retryText}>Reload App</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

export function ErrorBoundary({
  error,
  retry,
}: {
  error: Error;
  retry: () => Promise<void>;
}) {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>GYAVU Screen Error</Text>
      <Text style={styles.errorMessage}>{error?.message || "Something went wrong."}</Text>
      <Pressable onPress={() => void retry()} style={styles.retryButton}>
        <Text style={styles.retryText}>Try Again</Text>
      </Pressable>
    </View>
  );
}

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const bootStartedRef = useRef(false);

  useEffect(() => {
    if (bootStartedRef.current) return;
    bootStartedRef.current = true;

    void initSoundEngine();

    // Defer OS notification permission & scheduling until after initial frame settles
    const timer = setTimeout(() => {
      void (async () => {
        try {
          initNotificationHandler();
          const enabled = await getNotificationsEnabledPref();
          if (enabled) {
            const granted = await requestNotificationPermission();
            if (granted) {
              await scheduleSundayTestReminder();
            }
          }
        } catch {
          // Never interrupt startup if device notifications are restricted
        }
      })();
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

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
  const [fontTimedOut, setFontTimedOut] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) return;
    const timer = setTimeout(() => setFontTimedOut(true), 2500);
    return () => clearTimeout(timer);
  }, [fontsLoaded, fontError]);

  const ready = fontsLoaded || Boolean(fontError) || fontTimedOut;

  return (
    <GestureHandlerRootView style={styles.flexOne}>
      <SafeAreaProvider>
        <RootErrorBoundary>
          <ThemeProvider initialMode="light">
            {!ready ? (
              <View style={styles.splashLoader}>
                <GyavuLogo height={38} forceDark={false} />
                <ActivityIndicator size="small" color="#00B79E" style={{ marginTop: 18 }} />
              </View>
            ) : (
              <AuthProvider>
                <RootNavigator />
              </AuthProvider>
            )}
          </ThemeProvider>
        </RootErrorBoundary>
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
  errorContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#011338",
    marginBottom: 8,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 13,
    color: "#5E6E85",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#00B79E",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
