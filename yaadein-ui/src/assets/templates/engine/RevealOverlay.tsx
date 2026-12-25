"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Play } from "lucide-react";
import type { RevealStyle } from "../core/types";
import { getOpeningVideoById } from "../core/openingVideos";
import { HangingLanterns } from "./Motifs";

export interface RevealOverlayProps {
  styleType: RevealStyle;
  headline: string;
  eyebrow?: string;
  monogram?: string;
  displayDate?: string;
  displayTime?: string;
  photoUrl?: string;
  openingVideoId?: string;
  bgColor?: string;
  accentColor?: string;
  textColor?: string;
  ctaLabel?: string;
  autoSkipInEdit?: boolean;
  onUnveil?: () => void;
  children: React.ReactNode;
}

type VideoPhase = "idle" | "playing" | "frozen";

export function RevealOverlay({
  styleType,
  headline,
  eyebrow = "THE INVITATION",
  monogram = "✦",
  displayDate,
  displayTime,
  photoUrl,
  openingVideoId,
  bgColor = "#0C2920",
  accentColor = "#D4A853",
  textColor = "#FBF7EF",
  ctaLabel = "UNVEIL INVITATION",
  autoSkipInEdit = false,
  onUnveil,
  children,
}: RevealOverlayProps) {
  const [opened, setOpened] = useState(styleType === "none" || autoSkipInEdit);
  const [videoPhase, setVideoPhase] = useState<VideoPhase>("idle");
  const [showEndText, setShowEndText] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const videoPreset = styleType === "video" ? getOpeningVideoById(openingVideoId) : null;

  const handleOpen = () => {
    setOpened(true);
    onUnveil?.();
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || !el.duration) return;
    if (el.currentTime >= Math.max(0, el.duration - 0.85)) {
      setShowEndText(true);
    }
  };

  const handleStartVideo = () => {
    setShowEndText(false);
    setVideoPhase("playing");
    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // If playback is blocked/fails, jump smoothly to the frozen blank frame + dynamic overlay
          setVideoPhase("frozen");
          setShowEndText(true);
        });
      }
    }
  };

  const handleSkipVideo = () => {
    const el = videoRef.current;
    if (el) el.pause();
    setVideoPhase("frozen");
    setShowEndText(true);
  };

  // Scroll to unveil trigger once the video has reached the final frame
  useEffect(() => {
    if (opened || styleType !== "video" || videoPhase !== "frozen") return;

    let touchStartY = 0;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 6) {
        handleOpen();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY || 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const currentY = e.touches[0]?.clientY || 0;
      if (touchStartY - currentY > 18) {
        handleOpen();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        handleOpen();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [opened, styleType, videoPhase]);

  return (
    <div className="relative min-h-full w-full overflow-x-hidden">
      <motion.div
        animate={opened ? { opacity: 1, scale: 1 } : { opacity: 0.85, scale: 0.95 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>

      <AnimatePresence>
        {!opened && styleType === "video" && videoPreset && (
          <motion.div
            key={`reveal-video-${videoPreset.id}`}
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.75,
              transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#120E10] origin-center cursor-pointer"
            onClick={() => {
              if (videoPhase === "frozen" || showEndText) {
                handleOpen();
              }
            }}
          >
            {/* Soft blurred ambient background matching the video poster */}
            <div
              className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-2xl"
              style={{ backgroundImage: `url(${videoPreset.posterUrl})` }}
              aria-hidden="true"
            />

            {/* Centered 9:16 stage so slot percentages align identically on mobile & desktop */}
            <div className="relative h-full w-auto max-w-full aspect-[9/16] overflow-hidden shadow-2xl">
              {/* Underlying trimmed video */}
              <video
                ref={videoRef}
                src={videoPreset.videoUrl}
                poster={videoPreset.posterUrl}
                playsInline
                muted
                preload="metadata"
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => {
                  setVideoPhase("frozen");
                  setShowEndText(true);
                }}
                onError={() => {
                  setVideoPhase("frozen");
                  setShowEndText(true);
                }}
                className="h-full w-full object-cover"
              />

              {/* Crisp static first-frame poster while idle */}
              {videoPhase === "idle" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={videoPreset.posterUrl}
                  alt={videoPreset.label}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}

              {/* Crisp static end-frame when frozen so typography rests cleanly */}
              {videoPhase === "frozen" && (
                <motion.img
                  src={videoPreset.endFrameUrl}
                  alt=""
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}

              {/* Phase 1: Idle — Tap to Open */}
              <AnimatePresence>
                {videoPhase === "idle" && (
                  <motion.div
                    key="video-idle-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.3 } }}
                    className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
                    style={{
                      background: videoPreset.darkBackdrop
                        ? "radial-gradient(circle at center, rgba(16,6,8,0.42) 0%, rgba(16,6,8,0.68) 100%)"
                        : "radial-gradient(circle at center, rgba(255,252,248,0.12) 0%, rgba(28,18,22,0.42) 100%)",
                    }}
                  >
                    <p
                      className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase drop-shadow"
                      style={{ color: "#FFFDF9" }}
                    >
                      {eyebrow}
                    </p>
                    <h2
                      className="font-script-vibes mt-2 max-w-[85%] text-4xl leading-tight drop-shadow-lg sm:text-5xl"
                      style={{ color: "#FFFFFF" }}
                    >
                      {headline}
                    </h2>
                    <button
                      type="button"
                      onClick={handleStartVideo}
                      className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-[11px] font-semibold tracking-[0.2em] uppercase shadow-xl backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
                      style={{
                        backgroundColor: videoPreset.ctaBg,
                        color: videoPreset.ctaText,
                      }}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Tap to Open
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Phase 2: Playing — Subtle Skip Button */}
              {videoPhase === "playing" && (
                <button
                  type="button"
                  onClick={handleSkipVideo}
                  className="absolute top-4 right-4 z-20 cursor-pointer rounded-full bg-black/45 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-md transition hover:bg-black/65"
                >
                  Skip ›
                </button>
              )}

              {/* Phase 3: Frozen Final Blank Frame + Dynamic React Overlay (Fades in on last frame) */}
              <AnimatePresence>
                {(videoPhase === "frozen" || showEndText) && (
                  <motion.div
                    key="video-frozen-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 z-10"
                  >
                    {/* Soft dark scrim for dark dramatic videos */}
                    {videoPreset.darkBackdrop && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(16,6,8,0.62) 0%, rgba(16,6,8,0.18) 52%, rgba(16,6,8,0.52) 100%)",
                        }}
                      />
                    )}

                    {/* Optional Circular Monogram / Couple Photo Wreath Cutout */}
                    {videoPreset.circleSlot && (
                      <motion.div
                        initial={{ scale: 0.88, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full flex items-center justify-center"
                        style={{
                          top: `${videoPreset.circleSlot.topPct}%`,
                          width: `${videoPreset.circleSlot.sizePct}%`,
                          aspectRatio: "1 / 1",
                        }}
                      >
                        {videoPreset.circleSlot.mode === "photo-or-monogram" && photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={photoUrl}
                            alt={headline}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span
                            className="font-script-vibes text-center text-2xl leading-none font-normal sm:text-3xl"
                            style={{ color: videoPreset.inkColor }}
                          >
                            {monogram}
                          </span>
                        )}
                      </motion.div>
                    )}

                    {/* Dynamic Names, Eyebrow, Date & Enter Button positioned on the blank card */}
                    <motion.div
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.25, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center text-center"
                      style={{
                        top: `${videoPreset.textSlot.topPct}%`,
                        width: `${videoPreset.textSlot.widthPct}%`,
                      }}
                    >
                      <p
                        className="font-sans-montserrat text-[8.5px] font-semibold leading-snug tracking-[0.2em] uppercase"
                        style={{ color: videoPreset.mutedColor }}
                      >
                        {eyebrow}
                      </p>
                      <h2
                        className="font-script-vibes mt-1.5 break-words text-[34px] leading-[1.08] font-normal sm:text-4xl"
                        style={{ color: videoPreset.inkColor }}
                      >
                        {headline}
                      </h2>
                      {(displayDate || displayTime) && (
                        <p
                          className="font-serif-cormorant mt-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
                          style={{ color: videoPreset.accentColor }}
                        >
                          {displayDate}
                          {displayDate && displayTime ? " • " : ""}
                          {displayTime}
                        </p>
                      )}
                      {/* Animated Scroll Cue with Zoom Trigger */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35, duration: 0.6 }}
                        className="mt-5 flex flex-col items-center gap-1 cursor-pointer group"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpen();
                        }}
                      >
                        <span
                          className="font-sans-montserrat text-[9px] font-semibold tracking-[0.24em] uppercase opacity-90 group-hover:opacity-100 transition-opacity"
                          style={{ color: videoPreset.inkColor }}
                        >
                          Scroll To Explore
                        </span>
                        <motion.div
                          animate={{ y: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                        >
                          <ChevronDown
                            className="h-4 w-4"
                            style={{ color: videoPreset.accentColor }}
                          />
                        </motion.div>
                      </motion.div>
                    </motion.div>

                    {/* Replay option in corner */}
                    <button
                      type="button"
                      onClick={handleStartVideo}
                      className="absolute top-3 left-3 z-20 cursor-pointer rounded-full bg-black/35 px-3 py-1 text-[9.5px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-sm transition hover:bg-black/55"
                    >
                      ↻ Replay
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {!opened && styleType !== "video" && (
          <motion.div
            key="reveal-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: bgColor }}
          >
            {styleType === "curtain" && (
              <>
                <motion.div
                  exit={{ x: "-100%" }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="velvet-pleats absolute inset-y-0 left-0 w-1/2 border-r"
                  style={{ backgroundColor: bgColor, borderColor: `${accentColor}40` }}
                />
                <motion.div
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="velvet-pleats absolute inset-y-0 right-0 w-1/2 border-l"
                  style={{ backgroundColor: bgColor, borderColor: `${accentColor}40` }}
                />
                <HangingLanterns color={accentColor} />
                <div
                  className="pointer-events-none absolute inset-4 border"
                  style={{ borderColor: `${accentColor}55` }}
                />
              </>
            )}

            {styleType === "wax-seal" && (
              <>
                <div
                  className="paper-grain absolute inset-0"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${bgColor}, #14080d 90%)`,
                  }}
                />
                <motion.div
                  exit={{ y: "-65%", opacity: 0 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-1/2 border-b shadow-2xl"
                  style={{
                    borderColor: `${accentColor}55`,
                    clipPath: "polygon(0 0, 100% 0, 50% 96%)",
                    background: `linear-gradient(180deg, ${bgColor} 0%, rgba(0,0,0,0.28) 100%)`,
                  }}
                />
                <motion.div
                  exit={{ y: "65%", opacity: 0 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 border-t"
                  style={{
                    borderColor: `${accentColor}40`,
                    clipPath: "polygon(0 100%, 50% 10%, 100% 100%)",
                    background: `linear-gradient(0deg, ${bgColor} 0%, rgba(0,0,0,0.22) 100%)`,
                  }}
                />
              </>
            )}

            {styleType === "sliding-doors" && (
              <>
                <motion.div
                  exit={{ x: "-100%" }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 left-0 w-1/2 border-r-2 backdrop-blur-md"
                  style={{ backgroundColor: bgColor, borderColor: accentColor }}
                />
                <motion.div
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 right-0 w-1/2 border-l-2 backdrop-blur-md"
                  style={{ backgroundColor: bgColor, borderColor: accentColor }}
                />
              </>
            )}

            {styleType === "ribbon" && (
              <>
                <div className="paper-grain absolute inset-0" style={{ backgroundColor: bgColor }} />
                <motion.div
                  exit={{ scaleX: 0, opacity: 0 }}
                  transition={{ duration: 0.65 }}
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 shadow-lg"
                  style={{
                    background: `linear-gradient(90deg, ${accentColor}30, ${accentColor}95, ${accentColor}30)`,
                  }}
                />
              </>
            )}

            {styleType === "spotlight" && (
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at center, ${accentColor}28 0%, ${bgColor} 65%)`,
                }}
              />
            )}

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.08, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="relative z-10 flex max-w-sm flex-col items-center px-8 py-10 text-center"
            >
              {styleType === "curtain" ? (
                <div
                  className="flex h-72 w-72 flex-col items-center justify-center rounded-full border p-6 shadow-2xl sm:h-80 sm:w-80"
                  style={{
                    borderColor: accentColor,
                    boxShadow: `0 0 0 6px ${bgColor}, 0 0 0 7px ${accentColor}55, 0 25px 60px rgba(0,0,0,0.45)`,
                    backgroundColor: `${bgColor}EE`,
                  }}
                >
                  <p
                    className="font-sans-montserrat text-[10px] tracking-[0.3em] uppercase"
                    style={{ color: accentColor }}
                  >
                    {eyebrow}
                  </p>
                  <h2
                    className="font-script-vibes mt-3 text-4xl sm:text-5xl"
                    style={{ color: textColor }}
                  >
                    {headline}
                  </h2>
                  <button
                    type="button"
                    onClick={handleOpen}
                    className="font-sans-montserrat mt-6 cursor-pointer rounded-full border px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-transform hover:scale-105"
                    style={{
                      borderColor: accentColor,
                      color: bgColor,
                      backgroundColor: accentColor,
                    }}
                  >
                    {ctaLabel} ✦
                  </button>
                  <p
                    className="font-sans-montserrat mt-4 text-[9px] tracking-[0.28em] uppercase opacity-75"
                    style={{ color: textColor }}
                  >
                    TAP TO OPEN
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <p
                    className="font-sans-montserrat mb-4 text-[10px] tracking-[0.32em] uppercase"
                    style={{ color: accentColor }}
                  >
                    {eyebrow}
                  </p>
                  <h2
                    className="font-serif-cormorant mb-6 text-4xl font-medium tracking-wide sm:text-5xl"
                    style={{ color: textColor }}
                  >
                    {headline}
                  </h2>
                  <button
                    type="button"
                    onClick={handleOpen}
                    aria-label={ctaLabel}
                    className="group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 shadow-2xl transition-transform duration-300 hover:scale-110 active:scale-95"
                    style={{
                      borderColor: `${accentColor}CC`,
                      background: `radial-gradient(circle at 32% 30%, #f5dc99, ${accentColor} 58%, #8a6420 100%)`,
                      boxShadow: `0 12px 35px rgba(0,0,0,0.45), inset 0 2px 6px rgba(255,255,255,0.45)`,
                    }}
                  >
                    <span className="font-serif-cinzel text-sm font-bold tracking-widest text-[#1B1208]">
                      {monogram}
                    </span>
                  </button>
                  <span
                    className="font-sans-montserrat mt-5 text-[10px] font-medium tracking-[0.28em] uppercase opacity-85"
                    style={{ color: textColor }}
                  >
                    {styleType === "wax-seal" ? "Tap Wax Seal to Open" : ctaLabel}
                  </span>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
