"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "baby-cloud-cashmere",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#F8F4EE",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F2ECE3",
  textColor: "#352E28",
  mutedColor: "#7D7267",
  accentColor: "#B8955A",
  borderColor: "rgba(184, 149, 90, 0.28)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "celestial-crest",
  ornament: "celestial",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function CloudCashmereNeutral(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default CloudCashmereNeutral;
