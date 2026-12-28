import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "light" | "dark";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  navy: string;
  teal: string;
  tealDark: string;
  tealSoft: string;
  tealBorder: string;
  white: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  overlay: string;
  tabBarBg: string;
  inputBg: string;
  placeholder: string;
  subjectPhysics: string;
  subjectChemistry: string;
  subjectMaths: string;
  subjectBiology: string;
}

export const LIGHT_COLORS: ThemeColors = {
  background: "#F7FAF9",
  surface: "#FFFFFF",
  surfaceAlt: "#EFF5F3",
  surfaceElevated: "#FFFFFF",
  border: "#DCE7E3",
  borderStrong: "#C3D6D0",
  text: "#011338",
  textSecondary: "#2A3B59",
  textMuted: "#5E6E85",
  navy: "#011338",
  teal: "#00B79E",
  tealDark: "#00947F",
  tealSoft: "#E6F8F5",
  tealBorder: "#9FE5D9",
  white: "#FFFFFF",
  success: "#0F9D6E",
  successSoft: "#E7F8F1",
  warning: "#C97A10",
  warningSoft: "#FDF4E3",
  danger: "#D13B4B",
  dangerSoft: "#FDECEF",
  info: "#0E6BA8",
  infoSoft: "#E8F3FA",
  overlay: "rgba(1, 19, 56, 0.45)",
  tabBarBg: "#FFFFFF",
  inputBg: "#FFFFFF",
  placeholder: "#7C8BA1",
  subjectPhysics: "#0E6BA8",
  subjectChemistry: "#00947F",
  subjectMaths: "#B45309",
  subjectBiology: "#15803D",
};

export const DARK_COLORS: ThemeColors = {
  background: "#101415",
  surface: "#171D1F",
  surfaceAlt: "#1F272A",
  surfaceElevated: "#242E32",
  border: "#2B363A",
  borderStrong: "#3A484E",
  text: "#F3F7F6",
  textSecondary: "#CAD6D3",
  textMuted: "#8F9FA0",
  navy: "#E8F0FA",
  teal: "#14C9B0",
  tealDark: "#00B79E",
  tealSoft: "rgba(20, 201, 176, 0.14)",
  tealBorder: "rgba(20, 201, 176, 0.36)",
  white: "#FFFFFF",
  success: "#2CC98E",
  successSoft: "rgba(44, 201, 142, 0.15)",
  warning: "#F0A83A",
  warningSoft: "rgba(240, 168, 58, 0.15)",
  danger: "#F16674",
  dangerSoft: "rgba(241, 102, 116, 0.16)",
  info: "#4BA8E6",
  infoSoft: "rgba(75, 168, 230, 0.15)",
  overlay: "rgba(0, 0, 0, 0.65)",
  tabBarBg: "#151A1C",
  inputBg: "#1B2225",
  placeholder: "#7E8E91",
  subjectPhysics: "#5AB2EE",
  subjectChemistry: "#14C9B0",
  subjectMaths: "#F0A83A",
  subjectBiology: "#4ADE80",
};

export const FONTS = {
  displayRegular: "Manrope_400Regular",
  displayMedium: "Manrope_500Medium",
  displaySemiBold: "Manrope_600SemiBold",
  displayBold: "Manrope_700Bold",
  displayExtraBold: "Manrope_800ExtraBold",
  bodyRegular: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemiBold: "Inter_600SemiBold",
  bodyBold: "Inter_700Bold",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

const THEME_STORAGE_KEY = "gyavu_theme_mode_v1";

export interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  fonts: typeof FONTS;
  spacing: typeof SPACING;
  radii: typeof RADII;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "light",
  isDark: false,
  colors: LIGHT_COLORS,
  fonts: FONTS,
  spacing: SPACING,
  radii: RADII,
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({
  children,
  initialMode = "light",
}: {
  children: React.ReactNode;
  initialMode?: ThemeMode;
}) {
  const [mode, setMode] = useState<ThemeMode>(initialMode);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (active && (stored === "light" || stored === "dark")) {
          setMode(stored);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setMode(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      isDark: mode === "dark",
      colors: mode === "dark" ? DARK_COLORS : LIGHT_COLORS,
      fonts: FONTS,
      spacing: SPACING,
      radii: RADII,
      setTheme,
      toggleTheme,
    }),
    [mode, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
