"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "other-velvet-lounge",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#14100E",
  surfaceColor: "#1F1916",
  secondaryBg: "#1A1412",
  textColor: "#F6EFE9",
  mutedColor: "#A6988E",
  accentColor: "#D97706",
  borderColor: "rgba(217, 119, 6, 0.3)",
  displayFontClass: "font-serif-bodoni",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "art-deco-marquee",
  ornament: "art-deco",
  countdownVariant: "minimal-mono",
  itineraryLayout: "timeline",
  swatchShape: "circle",
  frameBorder: "none",
};

export function VelvetLoungeAfterHours(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default VelvetLoungeAfterHours;
