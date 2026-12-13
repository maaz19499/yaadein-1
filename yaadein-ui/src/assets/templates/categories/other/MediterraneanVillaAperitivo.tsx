"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "other-villa-aperitivo",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FAF4EA",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F3E9DB",
  textColor: "#2C221C",
  mutedColor: "#706258",
  accentColor: "#C4622D",
  borderColor: "rgba(196, 98, 45, 0.25)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "editorial-vogue-split",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function MediterraneanVillaAperitivo(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MediterraneanVillaAperitivo;
