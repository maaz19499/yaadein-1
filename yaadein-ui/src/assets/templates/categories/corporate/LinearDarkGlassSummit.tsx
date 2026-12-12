"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "corporate-dark-glass",
  revealStyle: "sliding-doors",
  darkMode: true,
  bgColor: "#090D16",
  surfaceColor: "rgba(17, 24, 39, 0.85)",
  secondaryBg: "rgba(15, 23, 42, 0.9)",
  textColor: "#F8FAFC",
  mutedColor: "#94A3B8",
  accentColor: "#38BDF8",
  borderColor: "rgba(56, 189, 248, 0.28)",
  displayFontClass: "font-sans-space",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "swiss-monograph",
  ornament: "celestial",
  countdownVariant: "minimal-mono",
  itineraryLayout: "cards",
  swatchShape: "circle",
  frameBorder: "single",
  customBadge: "Delegate Pass",
};

export function LinearDarkGlassSummit(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default LinearDarkGlassSummit;
