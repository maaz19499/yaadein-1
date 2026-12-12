"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "baby-blush-storybook",
  revealStyle: "ribbon",
  darkMode: false,
  bgColor: "#FDF5F3",
  surfaceColor: "#FFFFFF",
  secondaryBg: "#F9EAE7",
  textColor: "#3D2426",
  mutedColor: "#846468",
  accentColor: "#C96E76",
  borderColor: "rgba(201, 110, 118, 0.25)",
  displayFontClass: "font-serif-dm",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "scrapbook-polaroid",
  ornament: "botanical",
  countdownVariant: "pill-luxe",
  itineraryLayout: "cards",
  swatchShape: "heart",
  paperTexture: true,
  frameBorder: "single",
};

export function BlushButtercreamStorybook(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default BlushButtercreamStorybook;
