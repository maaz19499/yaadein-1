"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-champagne-toast",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F7F2EA",
  surfaceColor: "#FFFDF9",
  secondaryBg: "#EFE7DA",
  textColor: "#2A1F1B",
  mutedColor: "#72645D",
  accentColor: "#9B6F36",
  borderColor: "rgba(155, 111, 54, 0.28)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "editorial-vogue-split",
  ornament: "hairline",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "diamond",
  paperTexture: true,
  frameBorder: "double",
};

export function ChampagneToastSoiree(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default ChampagneToastSoiree;
