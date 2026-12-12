"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "graduation-ivy-crest",
  revealStyle: "wax-seal",
  darkMode: true,
  bgColor: "#132920",
  surfaceColor: "#1B382C",
  secondaryBg: "#173025",
  textColor: "#F7F3E9",
  mutedColor: "#BAC4BC",
  accentColor: "#D4A853",
  borderColor: "rgba(212, 168, 83, 0.35)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "celestial-crest",
  ornament: "laurel",
  countdownVariant: "royal-boxes",
  itineraryLayout: "cards",
  swatchShape: "diamond",
  foilHeadline: "gold",
  frameBorder: "double",
};

export function IvyLeagueCrestClassic(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default IvyLeagueCrestClassic;
