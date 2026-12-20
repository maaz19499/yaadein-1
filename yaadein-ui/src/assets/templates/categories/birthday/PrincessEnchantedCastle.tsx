"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-princess-castle",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FDF6F8",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F9ECF1",
  textColor: "#4B2336",
  mutedColor: "#7E566A",
  accentColor: "#C5748F",
  borderColor: "rgba(197, 116, 143, 0.3)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "celestial",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "heart",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/birthday-princess-castle.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(254,249,251,0.8) 0%, rgba(254,249,251,0.42) 54%, transparent 82%)",
};

export function PrincessEnchantedCastle(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default PrincessEnchantedCastle;
