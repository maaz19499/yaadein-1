"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-hindu-phere",
  revealStyle: "sliding-doors",
  darkMode: false,
  bgColor: "#FCF5E8",
  surfaceColor: "#FFFDF9",
  secondaryBg: "#F7EBD7",
  textColor: "#4A1814",
  mutedColor: "#754F44",
  accentColor: "#C45123",
  borderColor: "rgba(196, 81, 35, 0.32)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "mandala",
  countdownVariant: "royal-boxes",
  itineraryLayout: "timeline",
  swatchShape: "diamond",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/wedding-hindu-phere.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(253,247,236,0.78) 0%, rgba(253,247,236,0.42) 52%, transparent 80%)",
};

export function HinduMandapPhere(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default HinduMandapPhere;
