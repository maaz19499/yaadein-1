"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "engagement-champagne-atelier",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FAF5EE",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F4ECE0",
  textColor: "#2A211B",
  mutedColor: "#7B6D62",
  accentColor: "#B88940",
  borderColor: "rgba(184, 137, 64, 0.28)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "wax-arched-portrait",
  ornament: "hairline",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "diamond",
  paperTexture: true,
  frameBorder: "double",
};

export function ChampagneDiamondAtelier(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ChampagneDiamondAtelier;
