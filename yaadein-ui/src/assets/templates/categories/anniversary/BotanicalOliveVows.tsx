"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "anniversary-olive-vows",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#F3F6F0",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#E9EFE4",
  textColor: "#223127",
  mutedColor: "#647469",
  accentColor: "#55715D",
  borderColor: "rgba(85, 113, 93, 0.25)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "wax-arched-portrait",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function BotanicalOliveVows(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default BotanicalOliveVows;
