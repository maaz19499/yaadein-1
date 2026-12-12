"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-udaipur-palace",
  revealStyle: "sliding-doors",
  darkMode: false,
  bgColor: "#FCF7F0",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F7EDE0",
  textColor: "#2C1D1A",
  mutedColor: "#7A635B",
  accentColor: "#C4622D",
  borderColor: "rgba(196, 98, 45, 0.28)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "sacred-mandala",
  ornament: "mandala",
  countdownVariant: "pill-luxe",
  itineraryLayout: "timeline",
  swatchShape: "diamond",
  foilHeadline: "none",
  paperTexture: true,
  frameBorder: "double",
};

export function UdaipurPalaceTerracotta(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default UdaipurPalaceTerracotta;
