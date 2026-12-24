"use client";

import React, { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { getSiteUrl } from "@/lib/site";

export function ShareInviteButton({
  title,
  text,
  accentColor = "#D4A853",
  bgColor = "transparent",
  textColor = "#1A1A2E",
}: {
  title: string;
  text: string;
  accentColor?: string;
  bgColor?: string;
  textColor?: string;
}) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : getSiteUrl();
    let copied = false;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== "undefined") {
      try {
        const el = document.createElement("textarea");
        el.value = shareUrl;
        el.setAttribute("readonly", "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        copied = document.execCommand("copy");
        document.body.removeChild(el);
      } catch {
        copied = false;
      }
    }

    setFeedback(copied ? "Invite link copied!" : "Ready to share!");

    const isTouchDevice =
      typeof window !== "undefined" &&
      ("ontouchstart" in window || navigator.maxTouchPoints > 0);
    if (isTouchDevice && typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title, text, url: shareUrl }).catch(() => {});
    }

    window.setTimeout(() => setFeedback(null), 2600);
  };

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-6 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-all hover:scale-[1.03]"
        style={{
          borderColor: accentColor,
          backgroundColor: bgColor,
          color: textColor,
        }}
      >
        <Share2 className="h-3.5 w-3.5" style={{ color: accentColor }} />
        <span>Share Invitation</span>
      </button>
      {feedback && (
        <span
          role="status"
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium"
          style={{ backgroundColor: `${accentColor}22`, color: textColor }}
        >
          <Check className="h-3 w-3" style={{ color: accentColor }} />
          {feedback}
        </span>
      )}
    </div>
  );
}