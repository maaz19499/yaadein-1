"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { RevealStyle } from "../core/types";
import { HangingLanterns } from "./Motifs";

export interface RevealOverlayProps {
  styleType: RevealStyle;
  headline: string;
  eyebrow?: string;
  monogram?: string;
  bgColor?: string;
  accentColor?: string;
  textColor?: string;
  ctaLabel?: string;
  autoSkipInEdit?: boolean;
  onUnveil?: () => void;
  children: React.ReactNode;
}

export function RevealOverlay({
  styleType,
  headline,
  eyebrow = "THE INVITATION",
  monogram = "✦",
  bgColor = "#0C2920",
  accentColor = "#D4A853",
  textColor = "#FBF7EF",
  ctaLabel = "UNVEIL INVITATION",
  autoSkipInEdit = false,
  onUnveil,
  children,
}: RevealOverlayProps) {
  const [opened, setOpened] = useState(styleType === "none" || autoSkipInEdit);

  const handleOpen = () => {
    setOpened(true);
    onUnveil?.();
  };

  return (
    <div className="relative min-h-full w-full overflow-x-hidden">
      <div>{children}</div>

      <AnimatePresence>
        {!opened && (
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
