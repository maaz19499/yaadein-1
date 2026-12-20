"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-dino-safari",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FBF8F0",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F1F5EA",
  textColor: "#213829",
  mutedColor: "#546B5A",
  accentColor: "#3A6B4C",
  borderColor: "rgba(58, 107, 76, 0.28)",
  displayFontClass: "font-serif-dm",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  scriptHeadline: false,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/birthday-dino-safari.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(252,250,244,0.8) 0%, rgba(252,250,244,0.42) 52%, transparent 80%)",
};

export function DinoJungleSafari(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default DinoJungleSafari;
