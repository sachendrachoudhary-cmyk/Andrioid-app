import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

export type SoundKey = "tap" | "success" | "notify" | "alert";

const SOUND_SOURCES: Record<SoundKey, number> = {
  tap: require("../../assets/sounds/tap.wav"),
  success: require("../../assets/sounds/success.wav"),
  notify: require("../../assets/sounds/notify.wav"),
  alert: require("../../assets/sounds/alert.wav"),
};

const SOUND_PREF_KEY = "gyavu_sound_effects_enabled_v1";

let soundEnabled = true;
let initialized = false;
const players: Partial<Record<SoundKey, AudioPlayer>> = {};

export async function initSoundEngine(): Promise<void> {
  if (initialized) return;
  initialized = true;

  try {
    const stored = await AsyncStorage.getItem(SOUND_PREF_KEY);
    if (stored !== null) {
      soundEnabled = stored === "true";
    }
  } catch {
    // default enabled
  }

  try {
    await setAudioModeAsync({
      playsInSilentMode: false,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
    });
  } catch {
    // Ignore on platforms where audio mode is unsupported (e.g. web)
  }

  (Object.keys(SOUND_SOURCES) as SoundKey[]).forEach((key) => {
    try {
      const player = createAudioPlayer(SOUND_SOURCES[key]);
      player.volume = key === "tap" ? 0.55 : 0.85;
      players[key] = player;
    } catch {
      // Lazy fallback during playback
    }
  });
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
  try {
    let player = players[key];
    if (!player) {
      player = createAudioPlayer(SOUND_SOURCES[key]);
      player.volume = key === "tap" ? 0.55 : 0.85;
      players[key] = player;
    }
    player
      .seekTo(0)
      .then(() => {
        player?.play();
      })
      .catch(() => {
        try {
          player?.play();
        } catch {
          // ignore
        }
      });
  } catch {
    // Audio feedback must never crash UI interactions
  }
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
  initialized = false;
}
