"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-sunlit-brunch",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FAF5EE",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F3EAE0",
  textColor: "#2A241E",
  mutedColor: "#70665B",
  accentColor: "#C4622D",
  borderColor: "rgba(196, 98, 45, 0.25)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "wax-arched-portrait",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function SunlitGardenBrunch(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default SunlitGardenBrunch;
