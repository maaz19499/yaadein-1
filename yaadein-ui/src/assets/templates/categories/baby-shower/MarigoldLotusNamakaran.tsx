"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "baby-namakaran-lotus",
  revealStyle: "curtain",
  darkMode: false,
  bgColor: "#FCF6EB",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F7EBD8",
  textColor: "#3C1D13",
  mutedColor: "#7B5B4A",
  accentColor: "#C96A1B",
  borderColor: "rgba(201, 106, 27, 0.3)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "sacred-mandala",
  ornament: "mandala",
  countdownVariant: "royal-boxes",
  itineraryLayout: "timeline",
  swatchShape: "diamond",
  paperTexture: true,
  frameBorder: "double",
};

export function MarigoldLotusNamakaran(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MarigoldLotusNamakaran;
