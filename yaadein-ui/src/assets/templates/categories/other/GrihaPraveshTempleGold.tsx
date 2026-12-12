"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "other-griha-pravesh",
  revealStyle: "curtain",
  darkMode: false,
  bgColor: "#FCF6EC",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F7ECDC",
  textColor: "#3B1713",
  mutedColor: "#76574F",
  accentColor: "#B84323",
  borderColor: "rgba(184, 67, 35, 0.28)",
  displayFontClass: "font-serif-cinzel",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "sacred-mandala",
  ornament: "mandala",
  countdownVariant: "royal-boxes",
  itineraryLayout: "timeline",
  swatchShape: "diamond",
  paperTexture: true,
  frameBorder: "double",
};

export function GrihaPraveshTempleGold(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default GrihaPraveshTempleGold;
