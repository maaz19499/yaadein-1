"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-amalfi-botanical",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#F4F6F1",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#EBF0E6",
  textColor: "#223329",
  mutedColor: "#67796C",
  accentColor: "#4E6E58",
  borderColor: "rgba(78, 110, 88, 0.25)",
  displayFontClass: "font-serif-playfair",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "wax-arched-portrait",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "single",
};

export function AmalfiBotanicalSage(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default AmalfiBotanicalSage;
