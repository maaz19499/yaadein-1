"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-burgundy-wax-seal",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F8F3EC",
  surfaceColor: "#FFFDF9",
  secondaryBg: "#F3ECE2",
  textColor: "#3C1320",
  mutedColor: "#76545D",
  accentColor: "#6A1B2E",
  borderColor: "rgba(106, 27, 46, 0.25)",
  displayFontClass: "font-serif-bodoni",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "wax-arched-portrait",
  ornament: "botanical",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "heart",
  foilHeadline: "none",
  paperTexture: true,
  frameBorder: "double",
  customBadge: "Atelier Wax Seal",
};

export function BurgundyWaxSealRomance(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default BurgundyWaxSealRomance;
