"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "graduation-obsidian-gold",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#0E0F12",
  surfaceColor: "#17191F",
  secondaryBg: "#131419",
  textColor: "#F8F6F1",
  mutedColor: "#A4A7B3",
  accentColor: "#E3BC67",
  borderColor: "rgba(227, 188, 103, 0.32)",
  displayFontClass: "font-serif-bodoni",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "art-deco-marquee",
  ornament: "art-deco",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "timeline",
  swatchShape: "diamond",
  foilHeadline: "gold",
  frameBorder: "none",
};

export function ObsidianGoldMortarboard(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ObsidianGoldMortarboard;
