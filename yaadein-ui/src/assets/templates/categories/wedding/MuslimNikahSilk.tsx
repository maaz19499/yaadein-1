"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-muslim-nikah",
  revealStyle: "curtain",
  darkMode: false,
  bgColor: "#F6EFE6",
  surfaceColor: "#FFFDF9",
  secondaryBg: "#F9F3EB",
  textColor: "#42131D",
  mutedColor: "#6B454D",
  accentColor: "#9A6B2F",
  borderColor: "rgba(154, 107, 47, 0.35)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "illustrated-poster",
  ornament: "botanical",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "cards",
  swatchShape: "heart",
  scriptHeadline: true,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/wedding-muslim-nikah.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(252,247,240,0.78) 0%, rgba(252,247,240,0.44) 52%, transparent 80%)",
};

export function MuslimNikahSilk(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default MuslimNikahSilk;
