import React, { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Moon, Sun } from "lucide-react-native";
import { useTheme, type ThemeMode } from "@/lib/theme";
import { playSound } from "@/lib/sound";

export interface SunMoonThemeToggleProps {
  /** Controlled theme; omit to automatically bind to GYAVU ThemeProvider */
  theme?: ThemeMode;
  /** Called with next theme on tap */
  onThemeChange?: (next: ThemeMode) => void;
  /** Button diameter in dp (default 40) */
  size?: number;
  /** Swap duration in ms (matching @dhxwhy's graceful celestial arc) */
  duration?: number;
  /** Show cross-fading night sky with twinkling stars and day sky */
  sky?: boolean;
  /** Disable tap sound effect */
  disableSound?: boolean;
  style?: StyleProp<ViewStyle>;
}

interface CelestialBody {
  side: -1 | 1;
  spin: number;
}

const MOON: CelestialBody = { side: -1, spin: 25 };
const SUN: CelestialBody = { side: 1, spin: 120 };
const ARC_RADIUS_RATIO = 1.15;
const QUARTER_TURN = Math.PI / 2;
const KEYFRAME_STEPS = 24;

const NIGHT_SKY_COLORS: [string, string, string] = ["#090f2a", "#16204b", "#2a2f66"];
const DAY_SKY_COLORS: [string, string, string] = ["#4ea8ff", "#9fd3ff", "#e3f3ff"];

const STARS = [
  { x: 0.24, y: 0.22, r: 1.6, t: 2100 },
  { x: 0.66, y: 0.16, r: 1.2, t: 2600 },
  { x: 0.80, y: 0.42, r: 1.8, t: 1900 },
  { x: 0.38, y: 0.58, r: 1.1, t: 2900 },
  { x: 0.58, y: 0.74, r: 1.4, t: 2300 },
  { x: 0.14, y: 0.72, r: 1.2, t: 2500 },
];

function arcPoint(side: number, angle: number, radiusPx: number) {
  return {
    x: side * radiusPx * Math.sin(angle),
    y: radiusPx * (1 - Math.cos(angle)),
  };
}

function easeInCubic(t: number) {
  return t * t * t;
}

function easeOutBack(t: number) {
  const overshoot = 1.4;
  return 1 + (overshoot + 1) * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

function buildBodyCurves(body: CelestialBody, size: number) {
  const radiusPx = size * ARC_RADIUS_RATIO;
  const inputRange: number[] = [];
  const tx: number[] = [];
  const ty: number[] = [];
  const rot: string[] = [];
  const scale: number[] = [];
  const opacity: number[] = [];

  // Normalized progress p in [0, 1]: 0 = visible centered, 1 = parked past lower corner
  // Blend easeInCubic & easeOutBack kinematics along the dome circle
  for (let i = 0; i <= KEYFRAME_STEPS; i++) {
    const p = i / KEYFRAME_STEPS;
    inputRange.push(p);
    // Use smooth dome angle; rising (1 -> 0) uses slight overshoot near center
    const travelled = easeInCubic(p);
    const pt = arcPoint(body.side, travelled * QUARTER_TURN, radiusPx);
    tx.push(pt.x);
    ty.push(pt.y);
    rot.push(`${(body.side * body.spin * travelled).toFixed(2)}deg`);
    scale.push(1 - 0.28 * travelled);
    opacity.push(p < 0.55 ? 1 : Math.max(0, (1 - p) / 0.45));
  }

  return { inputRange, tx, ty, rot, scale, opacity };
}

function buildRisingCurves(body: CelestialBody, size: number) {
  const radiusPx = size * ARC_RADIUS_RATIO;
  const inputRange: number[] = [];
  const tx: number[] = [];
  const ty: number[] = [];
  const rot: string[] = [];
  const scale: number[] = [];
  const opacity: number[] = [];

  // Normalized progress t in [0, 1]: 0 = below horizon, 1 = risen into center with easeOutBack
  for (let i = 0; i <= KEYFRAME_STEPS; i++) {
    const t = i / KEYFRAME_STEPS;
    inputRange.push(t);
    const remaining = 1 - easeOutBack(t);
    const pt = arcPoint(body.side, remaining * QUARTER_TURN, radiusPx);
    tx.push(pt.x);
    ty.push(pt.y);
    rot.push(`${(body.side * body.spin * remaining).toFixed(2)}deg`);
    scale.push(1 - 0.28 * remaining);
    opacity.push(Math.min(1, t / 0.3));
  }

  return { inputRange, tx, ty, rot, scale, opacity };
}

export function SunMoonThemeToggle({
  theme: controlledTheme,
  onThemeChange,
  size = 40,
  duration = 900,
  sky = true,
  disableSound = false,
  style,
}: SunMoonThemeToggleProps) {
  const ctx = useTheme();
  const activeTheme: ThemeMode = controlledTheme ?? ctx.mode;
  const isLight = activeTheme === "light";

  // Master phase values:
  // moonPos: 0 = moon centered (dark), 1 = moon set below left (light)
  // sunPos: 0 = sun below right (dark), 1 = sun risen centered (light)
  // skyPhase: 0 = night sky, 1 = day sky
  const moonPos = useRef(new Animated.Value(isLight ? 1 : 0)).current;
  const sunPos = useRef(new Animated.Value(isLight ? 1 : 0)).current;
  const skyPhase = useRef(new Animated.Value(isLight ? 1 : 0)).current;
  const prevThemeRef = useRef<ThemeMode>(activeTheme);

  // Twinkling star opacities
  const starAnims = useRef(STARS.map(() => new Animated.Value(0.45))).current;

  useEffect(() => {
    if (!sky) return;
    const loops = starAnims.map((anim, idx) => {
      const half = Math.round((STARS[idx]?.t ?? 2400) / 2);
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay((idx * 290) % 900),
          Animated.timing(anim, {
            toValue: 1,
            duration: half,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: half,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      return loop;
    });
    return () => {
      loops.forEach((l) => l.stop());
    };
  }, [sky, starAnims]);

  useEffect(() => {
    if (prevThemeRef.current === activeTheme) return;
    prevThemeRef.current = activeTheme;

    const toLight = activeTheme === "light";
    const setDur = Math.round(duration * 0.65);
    const riseDur = Math.round(duration * 0.64);
    const riseDelay = Math.round(duration * 0.36);

    const anims: Animated.CompositeAnimation[] = [
      Animated.timing(skyPhase, {
        toValue: toLight ? 1 : 0,
        duration,
        easing: Easing.bezier(0.65, 0, 0.35, 1),
        useNativeDriver: true,
      }),
    ];

    if (toLight) {
      // Moon sets immediately, sun rises after 36% overlap delay
      anims.push(
        Animated.timing(moonPos, {
          toValue: 1,
          duration: setDur,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(riseDelay),
          Animated.timing(sunPos, {
            toValue: 1,
            duration: riseDur,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      );
    } else {
      // Sun sets immediately, moon rises after 36% overlap delay
      anims.push(
        Animated.timing(sunPos, {
          toValue: 0,
          duration: setDur,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(riseDelay),
          Animated.timing(moonPos, {
            toValue: 0,
            duration: riseDur,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      );
    }

    const parallel = Animated.parallel(anims);
    parallel.start();
    return () => {
      parallel.stop();
    };
  }, [activeTheme, duration, moonPos, sunPos, skyPhase]);

  const moonCurve = useMemo(() => buildBodyCurves(MOON, size), [size]);
  const sunCurve = useMemo(() => buildRisingCurves(SUN, size), [size]);

  const nightOpacity = skyPhase.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const dayOpacity = skyPhase.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const handlePress = () => {
    if (!disableSound) {
      playSound("tap");
    }
    const next: ThemeMode = activeTheme === "dark" ? "light" : "dark";
    if (controlledTheme === undefined) {
      ctx.setTheme(next);
    }
    onThemeChange?.(next);
  };

  const iconSize = Math.round(size * 0.5);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        activeTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: ctx.colors.border,
          backgroundColor: ctx.colors.surface,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
        style,
      ]}
    >
      {sky && (
        <>
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity: nightOpacity }]}
          >
            <LinearGradient
              colors={NIGHT_SKY_COLORS}
              locations={[0, 0.6, 1]}
              style={StyleSheet.absoluteFill}
            />
            {STARS.map((star, idx) => (
              <Animated.View
                key={idx}
                style={{
                  position: "absolute",
                  left: star.x * size,
                  top: star.y * size,
                  width: star.r * 2,
                  height: star.r * 2,
                  borderRadius: star.r,
                  backgroundColor: "#FFFFFF",
                  opacity: starAnims[idx],
                }}
              />
            ))}
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity: dayOpacity }]}
          >
            <LinearGradient
              colors={DAY_SKY_COLORS}
              locations={[0, 0.6, 1]}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </>
      )}

      {/* Moon riding the left sky dome */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.celestialLayer,
          {
            opacity: moonPos.interpolate({
              inputRange: moonCurve.inputRange,
              outputRange: moonCurve.opacity,
            }),
            transform: [
              {
                translateX: moonPos.interpolate({
                  inputRange: moonCurve.inputRange,
                  outputRange: moonCurve.tx,
                }),
              },
              {
                translateY: moonPos.interpolate({
                  inputRange: moonCurve.inputRange,
                  outputRange: moonCurve.ty,
                }),
              },
              {
                rotate: moonPos.interpolate({
                  inputRange: moonCurve.inputRange,
                  outputRange: moonCurve.rot,
                }),
              },
              {
                scale: moonPos.interpolate({
                  inputRange: moonCurve.inputRange,
                  outputRange: moonCurve.scale,
                }),
              },
            ],
          },
        ]}
      >
        <Moon size={iconSize} color="#FDE68A" fill="#FDE68A" strokeWidth={2} />
      </Animated.View>

      {/* Sun riding the right sky dome */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.celestialLayer,
          {
            opacity: sunPos.interpolate({
              inputRange: sunCurve.inputRange,
              outputRange: sunCurve.opacity,
            }),
            transform: [
              {
                translateX: sunPos.interpolate({
                  inputRange: sunCurve.inputRange,
                  outputRange: sunCurve.tx,
                }),
              },
              {
                translateY: sunPos.interpolate({
                  inputRange: sunCurve.inputRange,
                  outputRange: sunCurve.ty,
                }),
              },
              {
                rotate: sunPos.interpolate({
                  inputRange: sunCurve.inputRange,
                  outputRange: sunCurve.rot,
                }),
              },
              {
                scale: sunPos.interpolate({
                  inputRange: sunCurve.inputRange,
                  outputRange: sunCurve.scale,
                }),
              },
            ],
          },
        ]}
      >
        <Sun size={iconSize} color="#FB923C" fill="#FDBA74" strokeWidth={2.2} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    overflow: "hidden",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  celestialLayer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default SunMoonThemeToggle;
