"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-christian-chapel",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F8F6F1",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F1EEE6",
  textColor: "#25302B",
  mutedColor: "#616F68",
  accentColor: "#8C6F3D",
  borderColor: "rgba(140, 111, 61, 0.28)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "illustrated-poster",
  ornament: "botanical",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "cards",
  swatchShape: "heart",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/wedding-christian-chapel.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(252,251,248,0.76) 0%, rgba(252,251,248,0.4) 55%, transparent 82%)",
};

export function ChristianChapelFlorals(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ChristianChapelFlorals;
