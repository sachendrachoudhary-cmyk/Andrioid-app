import React from "react";
import { Pressable, type GestureResponderEvent, type PressableProps } from "react-native";
import * as Haptics from "expo-haptics";
import { playSound, type SoundKey } from "@/lib/sound";

export interface SoundPressableProps extends PressableProps {
  sound?: SoundKey | "none";
  haptic?: boolean;
}

export function SoundPressable({
  sound = "tap",
  haptic = true,
  onPress,
  ...rest
}: SoundPressableProps) {
  const handlePress = (event: GestureResponderEvent) => {
    if (sound !== "none") {
      playSound(sound);
    }
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.(event);
  };

  return <Pressable onPress={handlePress} {...rest} />;
}

export default SoundPressable;
