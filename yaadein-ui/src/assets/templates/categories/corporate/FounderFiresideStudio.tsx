"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "corporate-founder-fireside",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#FDFCFA",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F5F1EC",
  textColor: "#1A1A2E",
  mutedColor: "#6B6567",
  accentColor: "#C4622D",
  borderColor: "rgba(196, 98, 45, 0.25)",
  displayFontClass: "font-serif-cormorant",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "swiss-monograph",
  ornament: "hairline",
  countdownVariant: "pill-luxe",
  itineraryLayout: "timeline",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function FounderFiresideStudio(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default FounderFiresideStudio;
