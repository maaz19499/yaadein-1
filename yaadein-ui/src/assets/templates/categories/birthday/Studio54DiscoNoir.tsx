"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "birthday-studio-noir",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#0D0D10",
  surfaceColor: "#17171D",
  secondaryBg: "#131318",
  textColor: "#F9FAFB",
  mutedColor: "#9CA3AF",
  accentColor: "#F59E0B",
  borderColor: "rgba(245, 158, 11, 0.32)",
  displayFontClass: "font-serif-bodoni",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-space",
  heroVariant: "art-deco-marquee",
  ornament: "celestial",
  countdownVariant: "minimal-mono",
  itineraryLayout: "cards",
  swatchShape: "circle",
  foilHeadline: "gold",
  frameBorder: "single",
  customBadge: "VIP Guestlist",
};

export function Studio54DiscoNoir(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default Studio54DiscoNoir;
