"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "anniversary-ruby-velvet",
  revealStyle: "wax-seal",
  darkMode: true,
  bgColor: "#260912",
  surfaceColor: "#340E1A",
  secondaryBg: "#2D0C16",
  textColor: "#FDF5F2",
  mutedColor: "#CBB1B8",
  accentColor: "#E8C380",
  borderColor: "rgba(232, 195, 128, 0.32)",
  displayFontClass: "font-serif-bodoni",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "royal-lantern-arch",
  ornament: "lanterns",
  countdownVariant: "royal-boxes",
  itineraryLayout: "cards",
  swatchShape: "heart",
  foilHeadline: "gold",
  frameBorder: "double",
};

export function RubyVelvetEvening(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default RubyVelvetEvening;
