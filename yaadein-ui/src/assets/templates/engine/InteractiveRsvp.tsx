"use client";

import React, { useId, useState } from "react";
import { Check, CheckCircle2, Heart, Mail, Share2, Users } from "lucide-react";
import type { InviteData, RsvpSubmission } from "../core/types";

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
    const shareUrl = typeof window !== "undefined" ? window.location.href : "https://yaadein.app";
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

export function InteractiveRsvp({
  data,
  accentColor = "#D4A853",
  surfaceColor = "#FFFFFF",
  textColor = "#1A1A2E",
  mutedColor = "#6B6567",
  borderColor = "rgba(212, 168, 83, 0.35)",
  darkMode = false,
  onRsvpSubmit,
}: {
  data: InviteData;
  accentColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  darkMode?: boolean;
  onRsvpSubmit?: (payload: RsvpSubmission) => void;
}) {
  const uid = useId();
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [selectedEventIds, setSelectedEventIds] = useState<string[]>(() =>
    data.itinerary.map((item) => item.id)
  );
  const [mealPreference, setMealPreference] = useState("Vegetarian");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!data.rsvp.enabled) return null;

  const toggleEvent = (id: string) => {
    setSelectedEventIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const payload: RsvpSubmission = {
      guestName: guestName.trim(),
      attending,
      guestCount: attending === "yes" ? guestCount : 0,
      selectedEventIds: attending === "yes" ? selectedEventIds : [],
      mealPreference: data.rsvp.askMealPreference ? mealPreference : undefined,
      note: note.trim() || undefined,
    };
    onRsvpSubmit?.(payload);
    setSubmitted(true);
  };

  const inputBg = darkMode ? "rgba(255,255,255,0.06)" : "rgba(26,26,46,0.03)";

  return (
    <div
      className="mx-auto w-full max-w-xl rounded-2xl border p-6 shadow-sm sm:p-8"
      style={{
        backgroundColor: surfaceColor,
        borderColor,
        color: textColor,
      }}
    >
      <div className="text-center">
        <p className="font-script-vibes text-2xl sm:text-3xl" style={{ color: accentColor }}>
          kindly
        </p>
        <h3 className="font-serif-bodoni -mt-1 text-3xl tracking-[0.22em] uppercase sm:text-4xl">
          RSVP
        </h3>
        <p className="mt-2 text-xs tracking-wider opacity-80" style={{ color: mutedColor }}>
          {data.rsvp.deadlineText}
        </p>
      </div>

      {submitted ? (
        <div className="mt-6 rounded-xl border p-6 text-center" style={{ borderColor }}>
          <CheckCircle2 className="mx-auto h-9 w-9" style={{ color: accentColor }} />
          <h4 className="font-serif-cormorant mt-3 text-2xl font-semibold">
            {attending === "yes"
              ? `We're thrilled to host you, ${guestName}!`
              : `Thank you for letting us know, ${guestName}`}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: mutedColor }}>
            {attending === "yes"
              ? `Confirmed for ${guestCount} guest${guestCount > 1 ? "s" : ""}${
                  data.rsvp.allowPerEventSelection && selectedEventIds.length > 0
                    ? ` across ${selectedEventIds.length} event(s)`
                    : ""
                }.`
              : "You will be missed — thank you for sending your warm wishes."}
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 cursor-pointer text-[11px] font-semibold tracking-widest uppercase underline underline-offset-4"
            style={{ color: accentColor }}
          >
            Update Response
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor={`${uid}-guest-name`}
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: mutedColor }}
            >
              Guest Full Name
            </label>
            <input
              id={`${uid}-guest-name`}
              name="guestName"
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Meera & Arjun Verma"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors"
              style={{ backgroundColor: inputBg, borderColor, color: textColor }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(["yes", "no"] as const).map((choice) => {
              const active = attending === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setAttending(choice)}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold tracking-wider uppercase transition-all"
                  style={{
                    borderColor: active ? accentColor : borderColor,
                    backgroundColor: active ? `${accentColor}20` : inputBg,
                    color: textColor,
                  }}
                >
                  <Heart className="h-3.5 w-3.5" style={{ color: active ? accentColor : mutedColor }} />
                  <span>{choice === "yes" ? "Joyfully Accepts" : "Regretfully Declines"}</span>
                </button>
              );
            })}
          </div>

          {attending === "yes" && (
            <>
              {data.rsvp.askPlusOne && (
                <div
                  className="flex items-center justify-between rounded-xl border px-3.5 py-2.5"
                  style={{ borderColor, backgroundColor: inputBg }}
                >
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Users className="h-4 w-4" style={{ color: accentColor }} />
                    <span>Number of Guests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                      className="h-7 w-7 cursor-pointer rounded-full border text-sm font-semibold"
                      style={{ borderColor }}
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">{guestCount}</span>
                    <button
                      type="button"
                      onClick={() => setGuestCount((c) => Math.min(10, c + 1))}
                      className="h-7 w-7 cursor-pointer rounded-full border text-sm font-semibold"
                      style={{ borderColor }}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {data.rsvp.allowPerEventSelection && data.itinerary.length > 0 && (
                <div>
                  <span
                    className="mb-1.5 block text-[11px] font-semibold tracking-[0.18em] uppercase"
                    style={{ color: mutedColor }}
                  >
                    Events Attending
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {data.itinerary.map((ev) => {
                      const active = selectedEventIds.includes(ev.id);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => toggleEvent(ev.id)}
                          className="cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all"
                          style={{
                            borderColor: active ? accentColor : borderColor,
                            backgroundColor: active ? `${accentColor}20` : inputBg,
                            color: textColor,
                          }}
                        >
                          {active ? "✓ " : ""}
                          {ev.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {data.rsvp.askMealPreference && (
                <div>
                  <span
                    className="mb-1.5 block text-[11px] font-semibold tracking-[0.18em] uppercase"
                    style={{ color: mutedColor }}
                  >
                    Dining Preference
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {["Vegetarian", "Non-Veg", "Jain / Vegan", "Halal"].map((meal) => {
                      const active = mealPreference === meal;
                      return (
                        <button
                          key={meal}
                          type="button"
                          onClick={() => setMealPreference(meal)}
                          className="cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-all"
                          style={{
                            borderColor: active ? accentColor : borderColor,
                            backgroundColor: active ? `${accentColor}22` : inputBg,
                          }}
                        >
                          {meal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label htmlFor={`${uid}-guest-note`} className="sr-only">
              Blessing, dietary note, or song request
            </label>
            <textarea
              id={`${uid}-guest-note`}
              name="guestNote"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Leave a blessing, dietary note, or song request..."
              className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
              style={{ backgroundColor: inputBg, borderColor, color: textColor }}
            />
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl py-3 text-xs font-semibold tracking-[0.22em] uppercase transition-transform hover:scale-[1.01]"
            style={{
              backgroundColor: accentColor,
              color: darkMode ? "#121218" : "#FFFFFF",
            }}
          >
            Confirm RSVP
          </button>

          {data.rsvp.contactEmail && (
            <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px]" style={{ color: mutedColor }}>
              <Mail className="h-3 w-3" />
              <span>Concierge: {data.rsvp.contactEmail}</span>
            </p>
          )}
        </form>
      )}
    </div>
  );
}
