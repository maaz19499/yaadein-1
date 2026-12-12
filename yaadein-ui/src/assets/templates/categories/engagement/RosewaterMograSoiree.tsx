"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "engagement-rosewater-mogra",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#FDF5F6",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F9EAEF",
  textColor: "#3E1E29",
  mutedColor: "#84636E",
  accentColor: "#B44B6C",
  borderColor: "rgba(180, 75, 108, 0.25)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "sacred-mandala",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "heart",
  paperTexture: true,
  frameBorder: "single",
};

export function RosewaterMograSoiree(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default RosewaterMograSoiree;
