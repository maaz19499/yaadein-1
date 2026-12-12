"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-pastel-confetti",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FFF9F2",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#FFF1E6",
  textColor: "#2B1E24",
  mutedColor: "#7D6A71",
  accentColor: "#E15B64",
  borderColor: "rgba(225, 91, 100, 0.25)",
  displayFontClass: "font-serif-dm",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "scrapbook-polaroid",
  ornament: "hairline",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "double",
};

export function PastelConfettiAtelier(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default PastelConfettiAtelier;
