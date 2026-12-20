"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-marwari-mehendi",
  revealStyle: "curtain",
  darkMode: false,
  bgColor: "#FBF5E8",
  surfaceColor: "#FFFDF8",
  secondaryBg: "#F7EDDA",
  textColor: "#3D1E16",
  mutedColor: "#6F5143",
  accentColor: "#B8531E",
  borderColor: "rgba(184, 83, 30, 0.32)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "mandala",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "diamond",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/wedding-marwari-mehendi.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(253,248,236,0.78) 0%, rgba(253,248,236,0.42) 52%, transparent 80%)",
};

export function MarwariUmbrellaMehendi(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MarwariUmbrellaMehendi;
