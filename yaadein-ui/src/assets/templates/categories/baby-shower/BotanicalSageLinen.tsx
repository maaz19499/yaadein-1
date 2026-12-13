"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "baby-botanical-sage",
  revealStyle: "wax-seal",
  darkMode: false,
  bgColor: "#F3F6F1",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#EAF0E6",
  textColor: "#25352A",
  mutedColor: "#67786B",
  accentColor: "#5D7B64",
  borderColor: "rgba(93, 123, 100, 0.25)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "wax-arched-portrait",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "double",
};

export function BotanicalSageLinen(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default BotanicalSageLinen;
