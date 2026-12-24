import React from "react";
import { MessageCircle } from "lucide-react";
import type { InviteData } from "../core/types";
import { buildWhatsAppLink } from "../core/links";

export function WhatsAppRsvp({
  data,
  accentColor = "#D4A853",
  surfaceColor = "#FFFFFF",
  textColor = "#1A1A2E",
  mutedColor = "#6B6567",
  borderColor = "rgba(212, 168, 83, 0.35)",
  darkMode = false,
}: {
  data: InviteData;
  accentColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  darkMode?: boolean;
}) {
  if (!data.rsvp.enabled) return null;

  const href = buildWhatsAppLink(
    data.rsvp.whatsappNumber,
    `Hi! I would like to RSVP for ${data.headline}.`
  );
  if (!href) return null;

  return (
    <div
      className="mx-auto w-full max-w-xl rounded-2xl border p-6 text-center shadow-sm sm:p-8"
      style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
    >
      <p className="font-script-vibes text-2xl sm:text-3xl" style={{ color: accentColor }}>
        kindly
      </p>
      <h3 className="font-serif-bodoni -mt-1 text-3xl tracking-[0.22em] uppercase sm:text-4xl">
        RSVP
      </h3>
      {data.rsvp.deadlineText && (
        <p className="mt-2 text-xs tracking-wider opacity-80" style={{ color: mutedColor }}>
          {data.rsvp.deadlineText}
        </p>
      )}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-semibold tracking-[0.22em] uppercase transition-transform hover:scale-[1.02]"
        style={{ backgroundColor: accentColor, color: darkMode ? "#121218" : "#FFFFFF" }}
      >
        <MessageCircle className="h-4 w-4" />
        <span>RSVP on WhatsApp</span>
      </a>
    </div>
  );
}