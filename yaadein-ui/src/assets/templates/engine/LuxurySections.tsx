import React from "react";
import { Calendar, Clock, ExternalLink, Hotel, MapPin } from "lucide-react";
import type { InviteData } from "../core/types";

export function buildMapsLink(queryOrUrl: string): string {
  if (queryOrUrl.startsWith("http://") || queryOrUrl.startsWith("https://")) {
    return queryOrUrl;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryOrUrl)}`;
}

export function DressCodeBlock({
  dressCode,
  accentColor,
  textColor,
  mutedColor,
  surfaceColor,
  borderColor,
  swatchShape = "heart",
}: {
  dressCode: InviteData["dressCode"];
  accentColor: string;
  textColor: string;
  mutedColor: string;
  surfaceColor: string;
  borderColor: string;
  swatchShape?: "heart" | "circle" | "diamond";
}) {
  if (!dressCode) return null;

  return (
    <div
      className="mx-auto max-w-md rounded-2xl border px-6 py-5 text-center"
      style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
    >
      <p
        className="font-sans-montserrat text-[10px] font-semibold tracking-[0.26em] uppercase"
        style={{ color: accentColor }}
      >
        Dress Code
      </p>
      <h4 className="font-serif-cormorant mt-1 text-2xl font-medium">{dressCode.title}</h4>
      <div className="my-3 flex items-center justify-center gap-3">
        {dressCode.swatches.map((hex, i) =>
          swatchShape === "heart" ? (
            <svg key={i} width="22" height="20" viewBox="0 0 24 22" fill={hex} aria-label={hex}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : swatchShape === "diamond" ? (
            <span
              key={i}
              className="h-5 w-5 rotate-45 border border-black/10 shadow-sm"
              style={{ backgroundColor: hex }}
            />
          ) : (
            <span
              key={i}
              className="h-6 w-6 rounded-full border border-black/15 shadow-sm"
              style={{ backgroundColor: hex }}
            />
          )
        )}
      </div>
      {dressCode.note && (
        <p className="text-xs tracking-wide" style={{ color: mutedColor }}>
          {dressCode.note}
        </p>
      )}
    </div>
  );
}

export function ItineraryTimeline({
  items,
  accentColor,
  textColor,
  mutedColor,
  surfaceColor,
  borderColor,
  layout = "cards",
  forceSingleColumn = false,
}: {
  items: InviteData["itinerary"];
  accentColor: string;
  textColor: string;
  mutedColor: string;
  surfaceColor: string;
  borderColor: string;
  layout?: "cards" | "timeline" | "editorial";
  forceSingleColumn?: boolean;
}) {
  if (!items || items.length === 0) return null;

  return (
    <div
      className={
        layout === "cards"
          ? `grid gap-4 ${forceSingleColumn ? "grid-cols-1" : "sm:grid-cols-2"}`
          : layout === "timeline"
          ? "relative space-y-5 border-l pl-6"
          : "divide-y border-y"
      }
      style={{ borderColor }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={
            layout === "cards"
              ? "flex flex-col justify-between rounded-2xl border p-5 text-left transition-shadow hover:shadow-md"
              : layout === "timeline"
              ? "relative rounded-xl border p-5 text-left"
              : "py-5 text-left"
          }
          style={{
            backgroundColor: layout === "editorial" ? "transparent" : surfaceColor,
            borderColor,
            color: textColor,
          }}
        >
          {layout === "timeline" && (
            <span
              className="absolute top-6 -left-[31px] h-3 w-3 rounded-full border-2"
              style={{ backgroundColor: accentColor, borderColor: surfaceColor }}
            />
          )}

          <div>
            <div
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold tracking-[0.2em] uppercase"
              style={{ color: accentColor }}
            >
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {item.date}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {item.time}
              </span>
            </div>

            <h4 className="font-serif-cormorant mt-2 text-2xl font-semibold">{item.title}</h4>
            {item.lunarOrSubNote && (
              <p className="mt-0.5 text-xs italic" style={{ color: mutedColor }}>
                {item.lunarOrSubNote}
              </p>
            )}

            <div className="mt-3 space-y-1 text-xs" style={{ color: mutedColor }}>
              <p className="font-semibold" style={{ color: textColor }}>
                {item.venueName}
              </p>
              <p>{item.address}</p>
              {item.mealOrDressNote && (
                <p className="pt-1 text-[11px] font-medium" style={{ color: accentColor }}>
                  {item.mealOrDressNote}
                </p>
              )}
            </div>
          </div>

          {item.mapQuery && (
            <a
              href={buildMapsLink(item.mapQuery)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-fit items-center gap-1.5 border-b pb-0.5 text-[10px] font-semibold tracking-[0.2em] uppercase transition-opacity hover:opacity-75"
              style={{ borderColor: accentColor, color: accentColor }}
            >
              <MapPin className="h-3 w-3" />
              <span>Get Directions</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      ))}
    </div>
  );
}

export function VenueConciergeBlock({
  venue,
  accentColor,
  textColor,
  mutedColor,
  surfaceColor,
  borderColor,
  forceSingleColumn = false,
}: {
  venue: InviteData["venue"];
  accentColor: string;
  textColor: string;
  mutedColor: string;
  surfaceColor: string;
  borderColor: string;
  forceSingleColumn?: boolean;
}) {
  return (
    <div className={`grid gap-4 ${forceSingleColumn ? "grid-cols-1" : "sm:grid-cols-2"}`}>
      <div
        className="rounded-2xl border p-5 text-left"
        style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
      >
        <p
          className="font-sans-montserrat text-[10px] font-semibold tracking-[0.24em] uppercase"
          style={{ color: accentColor }}
        >
          Primary Venue
        </p>
        <h4 className="font-serif-cormorant mt-1.5 text-2xl font-semibold">{venue.name}</h4>
        <p className="mt-1 text-xs leading-relaxed" style={{ color: mutedColor }}>
          {venue.addressLine1}
          {venue.addressLine2 ? `, ${venue.addressLine2}` : ""}
        </p>
        <a
          href={buildMapsLink(venue.mapQueryOrUrl)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase transition-transform hover:scale-105"
          style={{ borderColor: accentColor, color: accentColor }}
        >
          <MapPin className="h-3 w-3" />
          Open in Maps
        </a>
      </div>

      {venue.hotelRecommendation ? (
        <div
          className="rounded-2xl border p-5 text-left"
          style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
        >
          <p
            className="font-sans-montserrat inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: accentColor }}
          >
            <Hotel className="h-3 w-3" /> Recommended Stay
          </p>
          <h4 className="font-serif-cormorant mt-1.5 text-2xl font-semibold">
            {venue.hotelRecommendation.name}
          </h4>
          <p className="mt-1 text-xs" style={{ color: mutedColor }}>
            {venue.hotelRecommendation.address}
          </p>
          {venue.hotelRecommendation.note && (
            <p className="mt-2 text-[11px] font-medium" style={{ color: accentColor }}>
              {venue.hotelRecommendation.note}
            </p>
          )}
        </div>
      ) : (
        <div
          className="flex flex-col justify-center rounded-2xl border p-5 text-left"
          style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
        >
          <p
            className="font-sans-montserrat text-[10px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: accentColor }}
          >
            Location City
          </p>
          <h4 className="font-serif-cormorant mt-1.5 text-2xl font-semibold">{venue.city}</h4>
          <p className="mt-1 text-xs" style={{ color: mutedColor }}>
            Tap “Open in Maps” for turn-by-turn navigation & parking arrival notes.
          </p>
        </div>
      )}
    </div>
  );
}
