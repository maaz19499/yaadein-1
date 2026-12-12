"use client";

import { useEffect } from "react";
import { TEMPLATE_GOOGLE_FONTS_URL } from "../core/fonts";

const FONT_LINK_ID = "yaadein-templates-google-fonts";

/**
 * Loads luxury Google Fonts on demand when a template or Studio renders,
 * keeping initial bundle & unrelated app routes unaffected.
 */
export function TemplateFontLoader() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (document.getElementById(FONT_LINK_ID)) return;

    const link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.rel = "stylesheet";
    link.href = TEMPLATE_GOOGLE_FONTS_URL;
    document.head.appendChild(link);
  }, []);

  return null;
}
