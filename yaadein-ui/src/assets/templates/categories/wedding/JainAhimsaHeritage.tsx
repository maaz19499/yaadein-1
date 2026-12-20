"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-jain-heritage",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FAF7F0",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F4EFE2",
  textColor: "#2C2418",
  mutedColor: "#6E6352",
  accentColor: "#B3822C",
  borderColor: "rgba(179, 130, 44, 0.3)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "illustrated-poster",
  ornament: "mandala",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "diamond",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/wedding-jain-heritage.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(252,249,243,0.75) 0%, rgba(252,249,243,0.38) 54%, transparent 82%)",
};

export function JainAhimsaHeritage(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default JainAhimsaHeritage;
