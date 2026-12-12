"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Music, Pause, Volume2 } from "lucide-react";

export function AudioPlayerPill({
  enabled,
  trackLabel,
  audioUrl,
  accentColor = "#D4A853",
  bgColor = "#14362B",
  textColor = "#FBF7EF",
  externalPlayingSignal,
}: {
  enabled: boolean;
  trackLabel: string;
  audioUrl?: string;
  accentColor?: string;
  bgColor?: string;
  textColor?: string;
  externalPlayingSignal?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopPlayback = useCallback(() => {
    setPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [audioUrl]);

  const playGentleChime = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      const notes = [261.63, 329.63, 392.0, 493.88];
      let step = 0;

      const trigger = () => {
        if (!ctxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length];
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.9);
        step += 1;
      };

      trigger();
      timerRef.current = window.setInterval(trigger, 1800);
    } catch {
      // Browser audio policy fallback
    }
  }, []);

  const startPlayback = useCallback(() => {
    setPlaying(true);
    if (audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
        audioRef.current.loop = true;
      }
      audioRef.current.play().catch(() => {});
    } else {
      playGentleChime();
    }
  }, [audioUrl, playGentleChime]);

  useEffect(() => {
    if (externalPlayingSignal && enabled && !playing) {
      const t = window.setTimeout(startPlayback, 0);
      return () => window.clearTimeout(t);
    }
  }, [externalPlayingSignal, enabled, playing, startPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  if (!enabled) return null;

  return (
    <button
      type="button"
      onClick={playing ? stopPlayback : startPlayback}
      aria-label={playing ? `Pause ${trackLabel}` : `Play ${trackLabel}`}
      className="fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase shadow-xl backdrop-blur-md transition-transform hover:scale-105"
      style={{
        backgroundColor: bgColor,
        borderColor: `${accentColor}99`,
        color: textColor,
      }}
    >
      {playing ? (
        <Pause className="h-3.5 w-3.5" style={{ color: accentColor }} />
      ) : (
        <Music className="h-3.5 w-3.5" style={{ color: accentColor }} />
      )}
      <span className="max-w-[140px] truncate">{playing ? "Pause Music" : "Play Music"}</span>
      {playing && <Volume2 className="h-3 w-3 animate-pulse" style={{ color: accentColor }} />}
    </button>
  );
}
