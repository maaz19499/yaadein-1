"use client";

import React, { useEffect, useRef } from "react";
import QRCode from "qrcode";
import Link from "next/link";
import { Camera, Sparkles } from "lucide-react";
import type { InviteData } from "../core/types";

export function YaadeinGalleryBridge({
  gallery,
  accentColor = "#D4A853",
  surfaceColor = "#FFFFFF",
  textColor = "#1A1A2E",
  mutedColor = "#6B6567",
  borderColor = "rgba(212, 168, 83, 0.35)",
  darkMode = false,
  forceSingleColumn = false,
}: {
  gallery: InviteData["yaadeinGallery"];
  accentColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  darkMode?: boolean;
  forceSingleColumn?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slug = gallery.eventSlug || "celebration";
  const relativeEventPath = `/e/${slug}`;
  const qrPayload =
    typeof window !== "undefined"
      ? `${window.location.origin}${relativeEventPath}`
      : `https://yaadein.app${relativeEventPath}`;

  useEffect(() => {
    if (!gallery.enabled || !canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      qrPayload,
      {
        width: 96,
        margin: 1,
        color: {
          dark: darkMode ? "#F8F6F0" : "#1A1A2E",
          light: "#00000000",
        },
      },
      () => {}
    );
  }, [qrPayload, gallery.enabled, darkMode]);

  if (!gallery.enabled) return null;

  return (
    <div
      className={`mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border p-5 ${
        forceSingleColumn ? "text-center" : "sm:flex-row sm:justify-between sm:p-6"
      }`}
      style={{
        backgroundColor: surfaceColor,
        borderColor,
        color: textColor,
      }}
    >
      <div className={`flex-1 text-center ${forceSingleColumn ? "" : "sm:text-left"}`}>
        <div
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
          style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
        >
          <Sparkles className="h-3 w-3" />
          <span>Powered by Yaadein AI</span>
        </div>
        <h4 className="font-serif-cormorant mt-2 text-xl font-semibold sm:text-2xl">
          {gallery.ctaLabel}
        </h4>
        <p className="mt-1 text-xs leading-relaxed" style={{ color: mutedColor }}>
          {gallery.subtitle}
        </p>
        <div
          className={`mt-3 flex flex-wrap items-center justify-center gap-2 ${
            forceSingleColumn ? "" : "sm:justify-start"
          }`}
        >
          <Link
            href={relativeEventPath}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-transform hover:scale-105"
            style={{
              backgroundColor: accentColor,
              color: darkMode ? "#121218" : "#FFFFFF",
            }}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Open Live Gallery</span>
          </Link>
          {gallery.guestPin && (
            <span
              className="rounded-full border px-3 py-1 text-[11px] font-mono font-semibold"
              style={{ borderColor, color: mutedColor }}
            >
              PIN: {gallery.guestPin}
            </span>
          )}
        </div>
      </div>

      <div
        className="flex shrink-0 flex-col items-center rounded-xl border p-2.5"
        style={{
          borderColor,
          backgroundColor: darkMode ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.7)",
        }}
      >
        <canvas ref={canvasRef} className="h-24 w-24" />
        <span className="mt-1 text-[9px] tracking-[0.2em] uppercase opacity-70">Scan Pass</span>
      </div>
    </div>
  );
}
