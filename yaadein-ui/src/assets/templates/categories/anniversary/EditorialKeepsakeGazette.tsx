"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "anniversary-keepsake-gazette",
  revealStyle: "none",
  darkMode: false,
  bgColor: "#F5F1E8",
  surfaceColor: "#FCF9F2",
  secondaryBg: "#ECE6D8",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#78350F",
  borderColor: "rgba(28, 25, 23, 0.22)",
  displayFontClass: "font-serif-dm",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "editorial-vogue-split",
  ornament: "hairline",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "circle",
  paperTexture: true,
  frameBorder: "double",
};

export function EditorialKeepsakeGazette(props: TemplateProps) {
  return (
    <LuxuryInviteComposer
      {...props}
      spec={spec}
      headerSlot={
        <div className="mb-8 border-y-2 border-[#1C1917]/80 py-2 text-center">
          <p className="font-serif-bodoni text-xs tracking-[0.35em] uppercase">
            THE ANNIVERSARY CHRONICLE · SPECIAL EDITION
          </p>
        </div>
      }
    />
  );
}

export default EditorialKeepsakeGazette;
