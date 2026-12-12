"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "corporate-black-tie-gala",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#160D12",
  surfaceColor: "#21141B",
  secondaryBg: "#1C1017",
  textColor: "#FAF5EF",
  mutedColor: "#BFAFB6",
  accentColor: "#D4A853",
  borderColor: "rgba(212, 168, 83, 0.34)",
  displayFontClass: "font-serif-bodoni",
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

export function AnnualGalaBlackTie(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default AnnualGalaBlackTie;
