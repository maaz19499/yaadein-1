"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-space-galaxy",
  revealStyle: "spotlight",
  darkMode: false,
  bgColor: "#EDF2FA",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#E2EAF6",
  textColor: "#0F172A",
  mutedColor: "#334155",
  accentColor: "#B45309",
  borderColor: "rgba(30, 41, 59, 0.28)",
  displayFontClass: "font-sans-space",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "celestial",
  countdownVariant: "minimal-mono",
  itineraryLayout: "cards",
  swatchShape: "circle",
  scriptHeadline: false,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/birthday-space-galaxy.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(240,246,255,0.82) 0%, rgba(230,238,250,0.48) 52%, transparent 80%)",
};

export function SpaceGalaxyExplorer(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default SpaceGalaxyExplorer;
