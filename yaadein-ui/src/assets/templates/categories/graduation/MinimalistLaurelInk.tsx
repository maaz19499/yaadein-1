"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "graduation-minimalist-laurel",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F6F6F4",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#ECEEF0",
  textColor: "#1F2933",
  mutedColor: "#616E7C",
  accentColor: "#52606D",
  borderColor: "rgba(82, 96, 109, 0.25)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "celestial-crest",
  ornament: "laurel",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "double",
};

export function MinimalistLaurelInk(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MinimalistLaurelInk;
