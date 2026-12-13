"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "other-heirloom-letterpress",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F9F6F0",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F1ECE2",
  textColor: "#1A1A2E",
  mutedColor: "#6B6567",
  accentColor: "#8C6D3F",
  borderColor: "rgba(140, 109, 63, 0.25)",
  displayFontClass: "font-serif-dm",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "celestial-crest",
  ornament: "hairline",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "double",
};

export function HeirloomLetterpressUniversal(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default HeirloomLetterpressUniversal;
