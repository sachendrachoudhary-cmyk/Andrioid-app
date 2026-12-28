import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Redirect, type Href } from "expo-router";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { GyavuLogo } from "@/components/ui/GyavuLogo";

export default function IndexGate() {
  const { user, isLoading } = useAuth();
  const { colors, fonts } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <GyavuLogo height={36} />
        <ActivityIndicator size="small" color={colors.teal} style={{ marginTop: 18 }} />
        <Text
          style={{
            marginTop: 10,
            fontFamily: fonts.bodyMedium,
            fontSize: 13,
            color: colors.textMuted,
          }}
        >
          Preparing your GYAVU workspace…
        </Text>
      </View>
    );
  }

  if (!user) {
    return <Redirect href={"/(auth)" as Href} />;
  }

  if (user.role === "teacher") {
    return <Redirect href={"/(teacher)" as Href} />;
  }
  if (user.role === "parent") {
    return <Redirect href={"/(parent)" as Href} />;
  }
  return <Redirect href={"/(student)" as Href} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
});
