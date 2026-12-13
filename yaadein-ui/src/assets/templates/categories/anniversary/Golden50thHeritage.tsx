"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "anniversary-golden-heritage",
  revealStyle: "curtain",
  darkMode: false,
  bgColor: "#FAF3E8",
  surfaceColor: "#FFFDF9",
  secondaryBg: "#F4E8D6",
  textColor: "#45151E",
  mutedColor: "#7A555C",
  accentColor: "#B8862D",
  borderColor: "rgba(184, 134, 45, 0.34)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "sacred-mandala",
  ornament: "mandala",
  countdownVariant: "royal-boxes",
  itineraryLayout: "timeline",
  swatchShape: "diamond",
  paperTexture: true,
  frameBorder: "double",
};

export function Golden50thHeritage(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default Golden50thHeritage;
