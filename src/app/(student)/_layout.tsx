import React from "react";
import { Redirect, Stack, type Href } from "expo-router";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function StudentLayout() {
  const { colors } = useTheme();
  const { user, isLoading } = useAuth();

  if (!isLoading && !user) {
    return <Redirect href={"/(auth)" as Href} />;
  }
  if (!isLoading && user?.role === "teacher") {
    return <Redirect href={"/(teacher)" as Href} />;
  }
  if (!isLoading && user?.role === "parent") {
    return <Redirect href={"/(parent)" as Href} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: "fade_from_bottom",
      }}
    />
  );
}
