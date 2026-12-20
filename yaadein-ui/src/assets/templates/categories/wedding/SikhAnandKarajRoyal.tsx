"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-sikh-anand-karaj",
  revealStyle: "curtain",
  darkMode: false,
  bgColor: "#FCF6E8",
  surfaceColor: "#FFFDF8",
  secondaryBg: "#F7ECD4",
  textColor: "#481915",
  mutedColor: "#755346",
  accentColor: "#C67C1E",
  borderColor: "rgba(198, 124, 30, 0.34)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "mandala",
  countdownVariant: "royal-boxes",
  itineraryLayout: "cards",
  swatchShape: "diamond",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/wedding-sikh-anand-karaj.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(253,248,236,0.78) 0%, rgba(253,248,236,0.42) 52%, transparent 80%)",
};

export function SikhAnandKarajRoyal(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default SikhAnandKarajRoyal;
