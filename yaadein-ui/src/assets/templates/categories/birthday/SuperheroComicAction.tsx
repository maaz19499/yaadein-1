"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-superhero-comic",
  revealStyle: "spotlight",
  darkMode: false,
  bgColor: "#F5F8FD",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#EBF1FA",
  textColor: "#14224A",
  mutedColor: "#465884",
  accentColor: "#DC2626",
  borderColor: "rgba(29, 78, 216, 0.28)",
  displayFontClass: "font-sans-space",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-space",
  heroVariant: "illustrated-poster",
  ornament: "art-deco",
  countdownVariant: "minimal-mono",
  itineraryLayout: "cards",
  swatchShape: "circle",
  scriptHeadline: false,
  frameBorder: "double",
  paperTexture: true,
  illustrationUrl: "/assets/templates/illustrations/birthday-superhero-comic.jpg",
  posterScrim:
    "radial-gradient(ellipse at center, rgba(248,251,255,0.86) 0%, rgba(248,251,255,0.52) 54%, transparent 82%)",
};

export function SuperheroComicAction(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default SuperheroComicAction;
