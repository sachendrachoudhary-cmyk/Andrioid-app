import React from "react";
import { Image, type ImageStyle, type StyleProp, View } from "react-native";
import { useTheme } from "@/lib/theme";

const LOGO_LIGHT = require("../../../assets/images/gyavu-logo.png");
const LOGO_DARK = require("../../../assets/images/gyavu-logo-dark.png");
const MARK_PNG = require("../../../assets/images/gyavu-mark.png");

export interface GyavuLogoProps {
  variant?: "full" | "mark";
  height?: number;
  forceDark?: boolean;
  style?: StyleProp<ImageStyle>;
}

export function GyavuLogo({
  variant = "full",
  height = 30,
  forceDark,
  style,
}: GyavuLogoProps) {
  const { isDark } = useTheme();
  const useDark = forceDark ?? isDark;

  if (variant === "mark") {
    const width = Math.round(height * (361 / 327));
    return (
      <View accessibilityRole="image" accessibilityLabel="GYAVU mark">
        <Image
          source={MARK_PNG}
          style={[{ width, height, resizeMode: "contain" }, style]}
        />
      </View>
    );
  }

  const width = Math.round(height * (1402 / 347));
  return (
    <View accessibilityRole="image" accessibilityLabel="GYAVU logo">
      <Image
        source={useDark ? LOGO_DARK : LOGO_LIGHT}
        style={[{ width, height, resizeMode: "contain" }, style]}
      />
    </View>
  );
}

export default GyavuLogo;
