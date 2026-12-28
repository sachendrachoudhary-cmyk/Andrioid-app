import AsyncStorage from "@react-native-async-storage/async-storage";
import { Asset } from "expo-asset";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export type SoundKey = "tap" | "success" | "notify" | "alert";

const SOUND_SOURCES: Record<SoundKey, number> = {
  tap: require("../../assets/sounds/tap.wav"),
  success: require("../../assets/sounds/success.wav"),
  notify: require("../../assets/sounds/notify.wav"),
  alert: require("../../assets/sounds/alert.wav"),
};

const SOUND_PREF_KEY = "gyavu_sound_effects_enabled_v1";

let soundEnabled = true;
let prefInitialized = false;
let audioModeReady = false;
const players: Partial<Record<SoundKey, AudioPlayer>> = {};
const resolvedUris: Partial<Record<SoundKey, string>> = {};

/**
 * Lightweight startup init: ONLY loads user preference from AsyncStorage.
 * Never allocates native AVPlayer / ExoPlayer instances at cold boot so
 * Expo Go (iOS & Android) starts fast and never crashes on launch.
 */
export async function initSoundEngine(): Promise<void> {
  if (prefInitialized) return;
  prefInitialized = true;

  try {
    const stored = await AsyncStorage.getItem(SOUND_PREF_KEY);
    if (stored !== null) {
      soundEnabled = stored === "true";
    }
  } catch {
    // default enabled
  }
}

async function ensureAudioMode(): Promise<void> {
  if (audioModeReady || Platform.OS === "web") return;
  audioModeReady = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: false,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
    });
  } catch {
    // Ignore on platforms where audio mode cannot be changed
  }
}

async function getOrCreatePlayer(key: SoundKey): Promise<AudioPlayer | null> {
  const existing = players[key];
  if (existing) return existing;

  try {
    await ensureAudioMode();
    let uri = resolvedUris[key];
    if (!uri) {
      const asset = Asset.fromModule(SOUND_SOURCES[key]);
      if (!asset.localUri) {
        await asset.downloadAsync();
      }
      uri = asset.localUri ?? asset.uri;
      if (uri) resolvedUris[key] = uri;
    }

    const source = uri ? { uri } : SOUND_SOURCES[key];
    const player = createAudioPlayer(source);
    player.volume = key === "tap" ? 0.55 : 0.85;
    players[key] = player;
    return player;
  } catch {
    return null;
  }
}

export async function getSoundEffectsEnabled(): Promise<boolean> {
  try {
    const stored = await AsyncStorage.getItem(SOUND_PREF_KEY);
    if (stored !== null) {
      soundEnabled = stored === "true";
    }
  } catch {
    // keep current value
  }
  return soundEnabled;
}

export async function setSoundEffectsEnabled(enabled: boolean): Promise<void> {
  soundEnabled = enabled;
  await AsyncStorage.setItem(SOUND_PREF_KEY, String(enabled)).catch(() => {});
}

export function playSound(key: SoundKey = "tap"): void {
  if (!soundEnabled) return;

  if (Platform.OS !== "web") {
    if (key === "success") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (key === "alert") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
  }

  void (async () => {
    try {
      const player = await getOrCreatePlayer(key);
      if (!player) return;
      try {
        await player.seekTo(0);
      } catch {
        // ignore seek before load
      }
      player.play();
    } catch {
      // Audio feedback must never crash UI interactions
    }
  })();
}

export function releaseSoundEngine(): void {
  (Object.keys(players) as SoundKey[]).forEach((key) => {
    try {
      players[key]?.remove();
    } catch {
      // ignore
    }
    delete players[key];
  });
  audioModeReady = false;
}
