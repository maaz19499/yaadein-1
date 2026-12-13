"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "corporate-davos-executive",
  revealStyle: "none",
  darkMode: true,
  bgColor: "#0B111E",
  surfaceColor: "#121B2E",
  secondaryBg: "#0F172A",
  textColor: "#F1F5F9",
  mutedColor: "#94A3B8",
  accentColor: "#CBD5E1",
  borderColor: "rgba(203, 213, 225, 0.22)",
  displayFontClass: "font-sans-space",
  bodyFontClass: "font-sans-jakarta",
  heroVariant: "swiss-monograph",
  ornament: "hairline",
  countdownVariant: "minimal-mono",
  itineraryLayout: "timeline",
  swatchShape: "circle",
  foilHeadline: "silver",
  frameBorder: "single",
  customBadge: "Invite-Only Forum",
};

export function DavosExecutiveKeynotes(props: TemplateProps) {
  return <LuxuryInviteComposer {...props} spec={spec} />;
}

export default DavosExecutiveKeynotes;
