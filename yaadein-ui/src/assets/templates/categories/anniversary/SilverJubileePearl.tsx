"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "anniversary-silver-pearl",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#F6F8FB",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#EDF1F7",
  textColor: "#1E293B",
  mutedColor: "#64748B",
  accentColor: "#64748B",
  borderColor: "rgba(100, 116, 139, 0.25)",
  displayFontClass: "font-serif-cormorant",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "wax-arched-portrait",
  ornament: "laurel",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "double",
};

export function SilverJubileePearl(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default SilverJubileePearl;
