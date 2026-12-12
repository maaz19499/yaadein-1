"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-neon-electric",
  revealStyle: "sliding-doors",
  darkMode: true,
  bgColor: "#100B22",
  surfaceColor: "#1A1336",
  secondaryBg: "#150F2B",
  textColor: "#F5F3FF",
  mutedColor: "#A89FD0",
  accentColor: "#EC4899",
  borderColor: "rgba(236, 72, 153, 0.35)",
  displayFontClass: "font-sans-space",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-space",
  heroVariant: "swiss-monograph",
  ornament: "celestial",
  countdownVariant: "minimal-mono",
  itineraryLayout: "timeline",
  swatchShape: "circle",
  frameBorder: "single",
  customBadge: "Afterparty Pass",
};

export function NeonArcadeElectric(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default NeonArcadeElectric;
