"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "corporate-arch-monograph",
  revealStyle: "none",
  darkMode: false,
  bgColor: "#F3F1EC",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#EAE6DF",
  textColor: "#18181B",
  mutedColor: "#52525B",
  accentColor: "#B45309",
  borderColor: "rgba(24, 24, 27, 0.16)",
  displayFontClass: "font-serif-dm",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "editorial-vogue-split",
  ornament: "hairline",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function ArchitecturalMonograph(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ArchitecturalMonograph;
