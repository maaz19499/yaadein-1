"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "baby-celestial-lullaby",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#10172A",
  surfaceColor: "#18223D",
  secondaryBg: "#141D34",
  textColor: "#F8F5EE",
  mutedColor: "#A9B5CC",
  accentColor: "#F3DC99",
  borderColor: "rgba(243, 220, 153, 0.28)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "celestial-crest",
  ornament: "celestial",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  frameBorder: "double",
};

export function StarryCelestialLullaby(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default StarryCelestialLullaby;
