"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "graduation-modern-editorial",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#F8F7F4",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#EFF2F8",
  textColor: "#18223D",
  mutedColor: "#5E6782",
  accentColor: "#2946A8",
  borderColor: "rgba(41, 70, 168, 0.22)",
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

export function ModernEditorialSerif(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ModernEditorialSerif;
