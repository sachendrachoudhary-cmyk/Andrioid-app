import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Speech from "expo-speech";

export type VoiceRate = 0.75 | 1.0 | 1.25 | 1.5;

export function splitTextIntoReadableLines(raw: string): string[] {
  if (!raw || !raw.trim()) return [];
  const cleaned = raw
    .replace(/```[\s\S]*?```/g, " formula block ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/→/g, " gives ")
    .replace(/⇌/g, " is in equilibrium with ")
    .replace(/Δ/g, " delta ")
    .replace(/²/g, " squared ")
    .replace(/³/g, " cubed ")
    .replace(/•/g, "")
    .replace(/\r\n/g, "\n");

  const lines: string[] = [];
  for (const para of cleaned.split("\n")) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    if (trimmed.length <= 160) {
      lines.push(trimmed);
    } else {
      const sentences = trimmed.split(/(?<=[.!?])\s+/);
      for (const s of sentences) {
        if (s.trim()) lines.push(s.trim());
      }
    }
  }
  return lines;
}

export interface VoiceReaderState {
  lines: string[];
  currentLineIndex: number;
  isSpeaking: boolean;
  isPaused: boolean;
  rate: VoiceRate;
  play: (startIndex?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  nextLine: () => void;
  prevLine: () => void;
  jumpToLine: (index: number) => void;
  setRate: (nextRate: VoiceRate) => void;
}

/**
 * Line-by-line Voice Agent for NCERT PDFs, Concept Notes, and Cheat Sheets.
 * Highlights the active line as it reads and supports play/pause/stop/speed.
 */
export function useVoiceReader(text: string): VoiceReaderState {
  const lines = useMemo(() => splitTextIntoReadableLines(text), [text]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRateState] = useState<VoiceRate>(1.0);

  const runIdRef = useRef(0);
  const rateRef = useRef<VoiceRate>(1.0);
  const linesRef = useRef<string[]>(lines);
  const indexRef = useRef(0);

  useEffect(() => {
    linesRef.current = lines;
    setCurrentLineIndex(0);
    indexRef.current = 0;
  }, [lines]);

  const speakAt = useCallback((idx: number, runId: number) => {
    const list = linesRef.current;
    if (runId !== runIdRef.current) return;
    if (idx < 0 || idx >= list.length) {
      setIsSpeaking(false);
      setIsPaused(false);
      return;
    }

    indexRef.current = idx;
    setCurrentLineIndex(idx);
    setIsSpeaking(true);
    setIsPaused(false);

    Speech.speak(list[idx], {
      language: "en-IN",
      rate: rateRef.current,
      pitch: 1.0,
      onDone: () => {
        if (runId === runIdRef.current) {
          speakAt(idx + 1, runId);
        }
      },
      onStopped: () => {
        // controlled via stop/pause
      },
      onError: () => {
        if (runId === runIdRef.current) {
          setIsSpeaking(false);
          setIsPaused(false);
        }
      },
    });
  }, []);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    Speech.stop();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  const play = useCallback(
    (startIndex?: number) => {
      if (linesRef.current.length === 0) return;
      runIdRef.current += 1;
      const myRun = runIdRef.current;
      Speech.stop();
      const target =
        typeof startIndex === "number"
          ? Math.max(0, Math.min(linesRef.current.length - 1, startIndex))
          : indexRef.current;
      speakAt(target, myRun);
    },
    [speakAt]
  );

  const pause = useCallback(() => {
    runIdRef.current += 1;
    Speech.stop();
    setIsSpeaking(false);
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    play(indexRef.current);
  }, [play]);

  const nextLine = useCallback(() => {
    const next = Math.min(linesRef.current.length - 1, indexRef.current + 1);
    indexRef.current = next;
    setCurrentLineIndex(next);
    if (isSpeaking) play(next);
  }, [isSpeaking, play]);

  const prevLine = useCallback(() => {
    const prev = Math.max(0, indexRef.current - 1);
    indexRef.current = prev;
    setCurrentLineIndex(prev);
    if (isSpeaking) play(prev);
  }, [isSpeaking, play]);

  const jumpToLine = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(linesRef.current.length - 1, idx));
      play(clamped);
    },
    [play]
  );

  const setRate = useCallback(
    (nextRate: VoiceRate) => {
      rateRef.current = nextRate;
      setRateState(nextRate);
      if (isSpeaking) {
        play(indexRef.current);
      }
    },
    [isSpeaking, play]
  );

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      Speech.stop();
    };
  }, []);

  return {
    lines,
    currentLineIndex,
    isSpeaking,
    isPaused,
    rate,
    play,
    pause,
    resume,
    stop,
    nextLine,
    prevLine,
    jumpToLine,
    setRate,
  };
}

export function speakShortText(text: string, rate: VoiceRate = 1.0): void {
  Speech.stop();
  Speech.speak(text, { language: "en-IN", rate, pitch: 1.0 });
}

export function stopAllSpeech(): void {
  Speech.stop();
}
