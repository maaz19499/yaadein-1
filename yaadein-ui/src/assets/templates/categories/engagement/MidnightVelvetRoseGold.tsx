"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "engagement-midnight-velvet",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#0B1021",
  surfaceColor: "#131B36",
  secondaryBg: "#172142",
  textColor: "#F8F3EF",
  mutedColor: "#A9B2CB",
  accentColor: "#E3A896",
  borderColor: "rgba(227, 168, 150, 0.3)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "celestial-crest",
  ornament: "celestial",
  countdownVariant: "royal-boxes",
  itineraryLayout: "timeline",
  swatchShape: "heart",
  frameBorder: "double",
};

export function MidnightVelvetRoseGold(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MidnightVelvetRoseGold;
