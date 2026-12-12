"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "engagement-minimalist-parchment",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F6F3EC",
  surfaceColor: "#FCFBF8",
  secondaryBg: "#EFEAE0",
  textColor: "#1E1E1E",
  mutedColor: "#6F6A63",
  accentColor: "#7C5E3C",
  borderColor: "rgba(124, 94, 60, 0.25)",
  displayFontClass: "font-serif-dm",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "editorial-vogue-split",
  ornament: "hairline",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function MinimalistParchmentSeal(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MinimalistParchmentSeal;
