"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import { LuxuryInviteComposer, type TemplateStyleSpec } from "../../engine/LuxuryInviteComposer";

const spec: TemplateStyleSpec = {
  id: "wedding-vogue-noir",
  revealStyle: "spotlight",
  darkMode: true,
  bgColor: "#101012",
  surfaceColor: "#18181C",
  secondaryBg: "#141417",
  textColor: "#F5F2EB",
  mutedColor: "#A19E95",
  accentColor: "#E5C687",
  borderColor: "rgba(229, 198, 135, 0.28)",
  displayFontClass: "font-serif-bodoni",
  scriptFontClass: "font-script-vibes",
  bodyFontClass: "font-sans-montserrat",
  heroVariant: "editorial-vogue-split",
  ornament: "hairline",
  countdownVariant: "editorial-hairline",
  itineraryLayout: "editorial",
  swatchShape: "circle",
  foilHeadline: "gold",
  frameBorder: "single",
};

export function VogueNoirEditorial(props: TemplateProps) {
  return (
    <LuxuryInviteComposer
      {...props}
      spec={spec}
      headerSlot={
        <div className="mb-8 flex items-center justify-between border-b border-white/15 pb-3 text-[10px] tracking-[0.28em] text-[#E5C687] uppercase">
          <span>THE WEDDING ISSUE</span>
          <span>VOL. I · COLLECTOR EDITION</span>
        </div>
      }
    />
  );
}

export default VogueNoirEditorial;
