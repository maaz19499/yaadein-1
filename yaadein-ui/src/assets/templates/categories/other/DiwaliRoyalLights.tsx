"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "other-diwali-lights",
  revealStyle: "curtain",
  darkMode: true,
  bgColor: "#13112B",
  surfaceColor: "#1C1940",
  secondaryBg: "#171434",
  textColor: "#FDF8EC",
  mutedColor: "#B9B4D8",
  accentColor: "#F5B841",
  borderColor: "rgba(245, 184, 65, 0.34)",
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
};

export function DiwaliRoyalLights(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default DiwaliRoyalLights;
