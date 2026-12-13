"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "engagement-art-deco-gatsby",
  revealStyle: "sliding-doors",
  darkMode: true,
  bgColor: "#121110",
  surfaceColor: "#1C1A17",
  secondaryBg: "#171512",
  textColor: "#F7F0DC",
  mutedColor: "#B4A98C",
  accentColor: "#DFB55B",
  borderColor: "rgba(223, 181, 91, 0.35)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "art-deco-marquee",
  ornament: "art-deco",
  countdownVariant: "royal-boxes",
  itineraryLayout: "cards",
  swatchShape: "diamond",
  foilHeadline: "gold",
  frameBorder: "none",
};

export function ArtDecoGatsbyGold(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ArtDecoGatsbyGold;
