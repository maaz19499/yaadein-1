"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "graduation-polaroid-journal",
  revealStyle: "none",
  darkMode: false,
  bgColor: "#FAF4EC",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F4EADF",
  textColor: "#2A2421",
  mutedColor: "#71655C",
  accentColor: "#B45309",
  borderColor: "rgba(180, 83, 9, 0.24)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "scrapbook-polaroid",
  ornament: "laurel",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function CampusPolaroidScrapbook(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default CampusPolaroidScrapbook;
