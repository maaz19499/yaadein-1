"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-emerald-jharokha",
  revealStyle: "curtain",
  darkMode: true,
  bgColor: "#0B251D",
  surfaceColor: "#113328",
  secondaryBg: "#153D30",
  textColor: "#FAF5E8",
  mutedColor: "#CBBF9E",
  accentColor: "#D4A853",
  borderColor: "rgba(212, 168, 83, 0.35)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "royal-lantern-arch",
  ornament: "lanterns",
  countdownVariant: "royal-boxes",
  itineraryLayout: "cards",
  swatchShape: "diamond",
  foilHeadline: "gold",
  frameBorder: "double",
  customBadge: "Royal Edition",
};

export function EmeraldJharokhaRoyal(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default EmeraldJharokhaRoyal;
