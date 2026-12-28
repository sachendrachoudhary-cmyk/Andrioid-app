import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "GYAVU",
  slug: "course-app",
  owner: "devapps80",
  scheme: "gyavu",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  userInterfaceStyle: "automatic",
  ios: {
    bundleIdentifier: "com.gyavu.app",
    supportsTablet: true,
    infoPlist: {
      NSCameraUsageDescription:
        "GYAVU uses your camera to scan textbook and handwritten doubts for step-by-step AI solutions.",
      NSPhotoLibraryUsageDescription:
        "GYAVU accesses your photo library so you can upload question photos, notes, and study diagrams.",
    },
  },
  android: {
    package: "com.gyavu.app",
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: "#FFFFFF",
    },
    softwareKeyboardLayoutMode: "resize",
    permissions: [
      "android.permission.POST_NOTIFICATIONS",
      "android.permission.CAMERA",
      "android.permission.VIBRATE",
    ],
  },
  web: {
    bundler: "metro",
    output: "single",
    favicon: "./assets/images/icon.png",
  },
  plugins: [
    "expo-router",
    "expo-font",
    "expo-audio",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        resizeMode: "contain",
        backgroundColor: "#FFFFFF",
        imageWidth: 240,
      },
    ],
    [
      "expo-notifications",
      {
        icon: "./assets/images/notification-icon.png",
        color: "#00B79E",
        defaultChannel: "gyavu-alerts",
        sounds: ["./assets/sounds/notify.wav", "./assets/sounds/alert.wav"],
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission:
          "Allow GYAVU to access your photos to scan textbook questions and upload diagrams.",
        cameraPermission:
          "Allow GYAVU to use your camera to capture doubts for AI solving.",
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    router: {
      origin: false,
    },
    eas: {
      projectId: process.env.EAS_PROJECT_ID || "de2632cd-6626-41cc-a635-562a7127e829",
    },
  },
  updates: {
    url: "https://u.expo.dev/de2632cd-6626-41cc-a635-562a7127e829",
  },
  runtimeVersion: {
    policy: "sdkVersion",
  },
});
