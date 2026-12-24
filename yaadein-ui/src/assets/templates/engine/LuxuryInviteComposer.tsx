"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { InviteData, RevealStyle, RsvpSubmission } from "../core/types";
import { RevealOverlay } from "./RevealOverlay";
import { CountdownTimer } from "./CountdownTimer";
import { ShareInviteButton } from "./ShareInviteButton";
import { WhatsAppRsvp } from "./WhatsAppRsvp";
import { AudioPlayerPill } from "./AudioPlayerPill";
import { YaadeinGalleryBridge } from "./YaadeinGalleryBridge";
import { PortraitPlaceholder } from "./PortraitPlaceholder";
import { DressCodeBlock, ItineraryTimeline, VenueConciergeBlock } from "./LuxurySections";
import {
  ArtDecoCorners,
  BotanicalSprigSvg,
  CelestialStarsSvg,
  HairlineDivider,
  HangingLanterns,
  LaurelWreathSvg,
  LotusMandalaSvg,
  MughalArchSvg,
} from "./Motifs";

export type HeroVariant =
  | "illustrated-poster"
  | "royal-lantern-arch"
  | "wax-arched-portrait"
  | "editorial-vogue-split"
  | "celestial-crest"
  | "art-deco-marquee"
  | "swiss-monograph"
  | "scrapbook-polaroid"
  | "sacred-mandala";

export type OrnamentTheme =
  | "lanterns"
  | "botanical"
  | "art-deco"
  | "mandala"
  | "laurel"
  | "celestial"
  | "hairline"
  | "none";

export interface TemplateStyleSpec {
  id: string;
  revealStyle: RevealStyle;
  darkMode: boolean;
  bgColor: string;
  surfaceColor: string;
  secondaryBg?: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  displayFontClass: string;
  scriptFontClass?: string;
  bodyFontClass: string;
  heroVariant: HeroVariant;
  ornament: OrnamentTheme;
  countdownVariant: "royal-boxes" | "editorial-hairline" | "pill-luxe" | "minimal-mono";
  itineraryLayout: "cards" | "timeline" | "editorial";
  swatchShape?: "heart" | "circle" | "diamond";
  foilHeadline?: "gold" | "silver" | "none";
  paperTexture?: boolean;
  frameBorder?: "double" | "single" | "none";
  customBadge?: string;
  illustrationUrl?: string;
  posterScrim?: string;
  scriptHeadline?: boolean;
}

function parseDateColumns(data: InviteData): {
  day: string;
  dayNum: string;
  monthYear: string;
} {
  if (data.displayDay && data.displayDayNumber && data.displayMonthYear) {
    return {
      day: data.displayDay,
      dayNum: data.displayDayNumber,
      monthYear: data.displayMonthYear,
    };
  }
  const match = data.displayDate.match(/([A-Za-z]+),?\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (match) {
    return {
      day: match[1].toUpperCase(),
      dayNum: match[2],
      monthYear: `${match[3].toUpperCase()}, ${match[4]}`,
    };
  }
  return {
    day: "DATE",
    dayNum: "✦",
    monthYear: data.displayDate.toUpperCase(),
  };
}

export function LuxuryInviteComposer({
  data,
  spec,
  mode = "live",
  viewportMode,
  revealOverride,
  onFieldSelect,
  headerSlot,
  footerSlot,
}: {
  data: InviteData;
  spec: TemplateStyleSpec;
  mode?: "live" | "preview" | "edit";
  viewportMode?: "mobile" | "desktop";
  revealOverride?: RevealStyle;
  onRsvpSubmit?: (payload: RsvpSubmission) => void;
  onFieldSelect?: (fieldKey: string) => void;
  headerSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
}) {
  const [unveiled, setUnveiled] = useState(false);
  const effectiveReveal =
    revealOverride ??
    (data.openingVideo?.enabled && data.openingVideo.videoId ? "video" : spec.revealStyle);
  const skipReveal = mode === "edit" || mode === "preview";
  const isForcedMobile = viewportMode === "mobile";

  const clickField = (key: string) => {
    if (mode === "edit") onFieldSelect?.(key);
  };

  const headlineStyleClass =
    spec.foilHeadline === "gold"
      ? "foil-gold-text"
      : spec.foilHeadline === "silver"
      ? "foil-silver-text"
      : "";

  const ContentWrapper = viewportMode ? "article" : "main";
  const isIllustratedPoster = spec.heroVariant === "illustrated-poster" && Boolean(spec.illustrationUrl);
  const dateCols = parseDateColumns(data);
    const hasPhoto = Boolean(data.honorees.photoUrl);
  const showPhotoPlaceholder = !hasPhoto && mode !== "live";
  const isVogueSplit = spec.heroVariant === "editorial-vogue-split" && (hasPhoto || showPhotoPlaceholder);

  return (
    <RevealOverlay
      key={`${effectiveReveal}-${data.openingVideo?.videoId ?? "default"}`}
      styleType={effectiveReveal}
      headline={data.headline}
      eyebrow={data.eyebrow}
      monogram={data.honorees.monogram || "✦"}
      displayDate={data.displayDate}
      displayTime={data.displayTime}
      photoUrl={data.honorees.photoUrl}
      openingVideoId={data.openingVideo?.videoId}
      bgColor={spec.darkMode ? spec.bgColor : spec.accentColor}
      accentColor={spec.darkMode ? spec.accentColor : spec.surfaceColor}
      textColor={spec.darkMode ? spec.textColor : "#FFFFFF"}
      autoSkipInEdit={skipReveal}
      onUnveil={() => setUnveiled(true)}
    >
      <div
        className={`relative min-h-screen w-full overflow-hidden ${spec.bodyFontClass} ${
          spec.paperTexture ? "paper-grain" : ""
        }`}
        style={{ backgroundColor: spec.bgColor, color: spec.textColor }}
      >
        {/* Continuous full-page illustrated backdrop so the theme never drops off when scrolling */}
        {isIllustratedPoster && spec.illustrationUrl && (
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <div
              className="absolute inset-0 bg-repeat-y bg-top"
              style={{
                backgroundImage: `url(${spec.illustrationUrl})`,
                backgroundSize: isForcedMobile ? "100% auto" : "min(100%, 720px) auto",
                opacity: 0.42,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(180deg, transparent 0%, ${spec.bgColor}99 42%, ${spec.bgColor}B8 70%, ${spec.bgColor}99 100%)`,
              }}
            />
          </div>
        )}

        {spec.ornament === "lanterns" && <HangingLanterns color={spec.accentColor} />}
        {spec.ornament === "art-deco" && <ArtDecoCorners color={spec.accentColor} />}
        {spec.ornament === "celestial" && <CelestialStarsSvg color={spec.accentColor} />}
        {spec.ornament === "botanical" && (
          <>
            <BotanicalSprigSvg
              color={spec.accentColor}
              className="pointer-events-none absolute top-0 left-0 z-[1] h-32 w-32 opacity-65 sm:h-44 sm:w-44"
            />
            <BotanicalSprigSvg
              color={spec.accentColor}
              flip
              className="pointer-events-none absolute right-0 bottom-0 z-[1] h-36 w-36 opacity-70 sm:h-48 sm:w-48"
            />
            <BotanicalSprigSvg
              color={spec.accentColor}
              className="pointer-events-none absolute bottom-0 left-0 z-[1] h-32 w-32 -scale-x-100 opacity-55 sm:h-44 sm:w-44"
            />
          </>
        )}

        {spec.frameBorder !== "none" && (
          <div
            className="pointer-events-none absolute inset-2.5 z-[1] rounded-2xl border sm:inset-5"
            style={{ borderColor: `${spec.accentColor}55` }}
          >
            {spec.frameBorder === "double" && (
              <div
                className="absolute inset-1.5 rounded-xl border"
                style={{ borderColor: `${spec.accentColor}30` }}
              />
            )}
          </div>
        )}

        <ContentWrapper
          className={`relative z-10 mx-auto max-w-4xl ${
            isIllustratedPoster ? "px-3 py-6" : "px-5 py-14"
          } ${isForcedMobile ? "" : isIllustratedPoster ? "sm:px-8 sm:py-10" : "sm:px-10 sm:py-20"}`}
        >
          {headerSlot}

          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="relative flex flex-col items-center text-center"
          >
            {isIllustratedPoster ? (
              <div
                className={`relative mx-auto w-full max-w-[520px] overflow-hidden rounded-2xl border shadow-2xl ${
                  isForcedMobile ? "min-h-[650px]" : "min-h-[660px] sm:min-h-[780px]"
                }`}
                style={{ borderColor: spec.borderColor }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.illustrationUrl}
                  alt={data.headline}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      spec.posterScrim ??
                      "radial-gradient(ellipse at center, rgba(255,252,247,0.82) 0%, rgba(255,252,247,0.48) 54%, rgba(255,252,247,0.04) 84%)",
                  }}
                />

                <div
                  className={`relative z-10 flex flex-col items-center justify-center px-6 pt-28 pb-44 text-center ${
                    isForcedMobile
                      ? "min-h-[650px]"
                      : "min-h-[660px] sm:min-h-[780px] sm:px-12 sm:pt-36 sm:pb-52"
                  }`}
                >
                  {data.sacredVerse && (
                    <p
                      onClick={() => clickField("sacredVerse")}
                      className="mb-2 max-w-xs text-xs font-medium tracking-wide sm:text-sm"
                      style={{ color: spec.accentColor }}
                    >
                      {data.sacredVerse}
                    </p>
                  )}

                  <HairlineDivider color={spec.accentColor} className="mb-3 w-44" />

                  <p
                    onClick={() => clickField("eyebrow")}
                    className="font-sans-montserrat max-w-[270px] text-[9.5px] font-semibold leading-relaxed tracking-[0.22em] uppercase sm:max-w-xs sm:text-[10px]"
                    style={{ color: spec.mutedColor }}
                  >
                    {data.eyebrow}
                  </p>

                  <h1
                    onClick={() => clickField("headline")}
                    className={`${
                      spec.scriptHeadline
                        ? spec.scriptFontClass || "font-script-vibes"
                        : spec.displayFontClass
                    } ${headlineStyleClass} mt-3 break-words text-4xl leading-[1.15] font-semibold ${
                      isForcedMobile ? "" : "sm:text-5xl"
                    }`}
                    style={{ color: spec.textColor }}
                  >
                    {data.headline}
                  </h1>

                  <p
                    onClick={() => clickField("subheadline")}
                    className="mt-2.5 max-w-[265px] text-[11.5px] leading-relaxed sm:max-w-xs sm:text-xs"
                    style={{ color: spec.mutedColor }}
                  >
                    {data.subheadline}
                  </p>

                  {/* Editorial 3-Column Date & Time Lockup */}
                  <div className="my-4 grid w-full max-w-[310px] grid-cols-3 items-center gap-2">
                    <div
                      className="border-y py-1.5 text-[9.5px] font-semibold tracking-[0.18em] uppercase"
                      style={{ borderColor: `${spec.accentColor}75`, color: spec.textColor }}
                    >
                      {dateCols.day}
                    </div>
                    <div className="px-1">
                      <div
                        className="font-serif-cormorant text-3xl leading-none font-bold sm:text-4xl"
                        style={{ color: spec.textColor }}
                      >
                        {dateCols.dayNum}
                      </div>
                      <div
                        className="font-sans-montserrat mt-1 text-[8.5px] font-semibold tracking-[0.16em] uppercase"
                        style={{ color: spec.accentColor }}
                      >
                        {dateCols.monthYear}
                      </div>
                    </div>
                    <div
                      className="border-y py-1.5 text-[9.5px] font-semibold tracking-[0.14em] uppercase"
                      style={{ borderColor: `${spec.accentColor}75`, color: spec.textColor }}
                    >
                      {data.displayTime}
                    </div>
                  </div>

                  <div className="mt-1 max-w-[250px] text-[11px] leading-snug sm:max-w-xs">
                    <p
                      className="font-script-vibes text-lg leading-none"
                      style={{ color: spec.accentColor }}
                    >
                      Venue
                    </p>
                    <p className="mt-1 font-semibold" style={{ color: spec.textColor }}>
                      {data.venue.name}
                    </p>
                    <p className="text-[10.5px]" style={{ color: spec.mutedColor }}>
                      {data.venue.addressLine1}
                      {data.venue.city ? `, ${data.venue.city}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
            {spec.heroVariant === "royal-lantern-arch" && (
              <MughalArchSvg
                color={spec.accentColor}
                opacity={0.22}
                className="pointer-events-none absolute -top-8 left-1/2 h-[420px] w-[320px] -translate-x-1/2"
              />
            )}

            {spec.ornament === "mandala" && (
              <LotusMandalaSvg color={spec.accentColor} size={62} className="mb-3" />
            )}
            {spec.ornament === "laurel" && (
              <LaurelWreathSvg color={spec.accentColor} size={58} className="mb-3" />
            )}

            {data.sacredVerse && (
              <p
                onClick={() => clickField("sacredVerse")}
                className="mb-3 text-sm tracking-wide opacity-90 sm:text-base"
                style={{ color: spec.accentColor }}
              >
                {data.sacredVerse}
              </p>
            )}

            {spec.customBadge && (
              <span
                className="mb-3 inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[10px] font-semibold tracking-[0.22em] uppercase"
                style={{ borderColor: `${spec.accentColor}55`, color: spec.accentColor }}
              >
                <Sparkles className="h-2.5 w-2.5" /> {spec.customBadge}
              </span>
            )}

            <p
              onClick={() => clickField("eyebrow")}
              className="font-sans-montserrat text-[10px] font-semibold tracking-[0.3em] uppercase sm:text-xs"
              style={{ color: spec.mutedColor }}
            >
              {data.eyebrow}
            </p>

            {spec.heroVariant === "celestial-crest" && data.honorees.monogram && (
              <div
                className="my-4 flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-inner"
                style={{
                  borderColor: spec.accentColor,
                  boxShadow: `0 0 0 4px ${spec.bgColor}, 0 0 0 5px ${spec.accentColor}44`,
                }}
              >
                <span
                  className={`${spec.displayFontClass} text-lg font-semibold tracking-wider`}
                  style={{ color: spec.accentColor }}
                >
                  {data.honorees.monogram}
                </span>
              </div>
            )}

            {spec.heroVariant === "art-deco-marquee" && (
              <div className="my-4 border-y-2 px-8 py-2" style={{ borderColor: spec.accentColor }}>
                <span
                  className="font-serif-cinzel text-xs font-bold tracking-[0.35em] uppercase"
                  style={{ color: spec.accentColor }}
                >
                  {data.honorees.monogram || "GALA EDITION"}
                </span>
              </div>
            )}

            {spec.heroVariant === "sacred-mandala" && data.honorees.monogram && (
              <div
                className="mb-2 rounded-full border px-4 py-1 text-[11px] font-semibold tracking-[0.26em] uppercase"
                style={{ borderColor: `${spec.accentColor}55`, color: spec.accentColor }}
              >
                {data.honorees.monogram}
              </div>
            )}

            {spec.heroVariant === "wax-arched-portrait" && (hasPhoto || showPhotoPlaceholder) && (
              <div className="relative my-6">
                <span
                  className="absolute top-1/2 -left-6 -translate-y-1/2 text-xs"
                  style={{ color: spec.accentColor }}
                >
                  ✦
                </span>
                <div
                  className="h-72 w-52 overflow-hidden rounded-t-full border-2 p-1.5 shadow-lg sm:h-80 sm:w-60"
                  style={{ borderColor: spec.accentColor }}
                >
                  {hasPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.honorees.photoUrl}
                      alt={data.headline}
                      className="h-full w-full rounded-t-full object-cover"
                    />
                  ) : (
                    <PortraitPlaceholder color={spec.accentColor} className="rounded-t-full" />
                  )}
                </div>
                <span
                  className="absolute top-1/2 -right-6 -translate-y-1/2 text-xs"
                  style={{ color: spec.accentColor }}
                >
                  ✦
                </span>
              </div>
            )}

            {isVogueSplit && (
              <div
                className={`my-6 grid w-full items-center gap-6 text-center ${
                  isForcedMobile ? "grid-cols-1" : "sm:grid-cols-12 sm:text-left"
                }`}
              >
                <div className={`min-w-0 ${isForcedMobile ? "" : "sm:col-span-7"}`}>
                  <h1
                    onClick={() => clickField("headline")}
                    className={`${spec.displayFontClass} ${headlineStyleClass} break-words text-4xl leading-[1.08] font-medium tracking-tight ${
                      isForcedMobile ? "" : "sm:text-6xl"
                    }`}
                  >
                    {data.headline}
                  </h1>
                  <p className="mt-4 text-sm leading-relaxed" style={{ color: spec.mutedColor }}>
                    {data.subheadline}
                  </p>
                </div>
                <div className={`min-w-0 ${isForcedMobile ? "mx-auto w-56" : "sm:col-span-5"}`}>
                  <div
                    className="aspect-[3/4] overflow-hidden border p-1.5"
                    style={{ borderColor: spec.accentColor }}
                  >
                  {hasPhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={data.honorees.photoUrl}
                        alt={data.headline}
                        className="h-full w-full object-cover grayscale transition-all duration-500 hover:grayscale-0"
                      />
                    ) : (
                      <PortraitPlaceholder color={spec.accentColor} />
                    )}
                  </div>
                </div>
              </div>
            )}

                        {spec.heroVariant === "scrapbook-polaroid" && (hasPhoto || showPhotoPlaceholder) && (
              <div
                className="my-6 -rotate-2 rounded-sm border bg-white p-3 pb-7 shadow-xl"
                style={{ borderColor: spec.borderColor }}
              >
                {hasPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.honorees.photoUrl}
                    alt={data.headline}
                    className="h-60 w-56 object-cover sm:h-72 sm:w-64"
                  />
                ) : (
                  <div className="h-60 w-56 sm:h-72 sm:w-64">
                    <PortraitPlaceholder color={spec.accentColor} />
                  </div>
                )}
                <p
                  className="font-script-vibes mt-3 text-center text-2xl"
                  style={{ color: "#1A1A2E" }}
                >
                  {data.headline}
                </p>
              </div>
            )}

            {spec.heroVariant === "swiss-monograph" && (
              <div
                className="my-5 w-full border-y py-8 text-left"
                style={{ borderColor: `${spec.accentColor}45` }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <span
                    className="font-sans-space text-xs font-semibold tracking-[0.22em] uppercase"
                    style={{ color: spec.accentColor }}
                  >
                    {data.honorees.monogram || "EDITION"}
                  </span>
                  <span className="font-sans-space text-xs" style={{ color: spec.mutedColor }}>
                    {data.displayDate}
                  </span>
                </div>
                <h1
                  className={`${spec.displayFontClass} ${headlineStyleClass} mt-3 text-4xl font-bold tracking-tight sm:text-6xl`}
                >
                  {data.headline}
                </h1>
              </div>
            )}

             {!isVogueSplit && spec.heroVariant !== "swiss-monograph" && (
                <h1
                  onClick={() => clickField("headline")}
                  className={`${spec.displayFontClass} ${headlineStyleClass} mt-3 text-4xl leading-tight font-semibold sm:text-6xl`}
                >
                  {data.headline}
                </h1>
              )}

               {!isVogueSplit && (
              <p
                onClick={() => clickField("subheadline")}
                className="mt-3 max-w-xl text-sm leading-relaxed sm:text-base"
                style={{ color: spec.mutedColor }}
              >
                {data.subheadline}
              </p>
            )}

            <HairlineDivider color={spec.accentColor} className="my-6 w-full" />

            <div
              className="w-full max-w-2xl rounded-2xl border px-6 py-5 shadow-sm"
              style={{ backgroundColor: spec.surfaceColor, borderColor: spec.borderColor }}
            >
              <p
                className="font-sans-montserrat text-[11px] font-semibold tracking-[0.24em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {data.displayDate}
              </p>
              <p className="font-serif-cormorant mt-1 text-2xl font-semibold sm:text-3xl">
                {data.venue.name} · {data.venue.city}
              </p>
              <p className="mt-1 text-xs" style={{ color: spec.mutedColor }}>
                {data.displayTime}
                {data.lunarOrSubDate ? ` · ${data.lunarOrSubDate}` : ""}
              </p>
            </div>
              </>
            )}
          </motion.section>

          <section className="mt-12 text-center">
            <div
              className="relative overflow-hidden rounded-2xl border p-6 shadow-md backdrop-blur-[2px] sm:p-9"
              style={{
                backgroundColor: isIllustratedPoster
                  ? "rgba(255, 253, 249, 0.88)"
                  : spec.secondaryBg || spec.surfaceColor,
                borderColor: spec.borderColor,
              }}
            >
              {isIllustratedPoster && spec.ornament === "mandala" && (
                <LotusMandalaSvg
                  color={spec.accentColor}
                  size={44}
                  className="mx-auto mb-3 opacity-85"
                />
              )}
              {isIllustratedPoster && spec.ornament === "botanical" && (
                <BotanicalSprigSvg
                  color={spec.accentColor}
                  className="pointer-events-none absolute -top-2 -right-2 h-24 w-24 opacity-35"
                />
              )}
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.25em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {data.hostsLine}
              </p>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed sm:text-base">
                {data.invitationMessage}
              </p>

              {(data.honorees.primaryName || data.honorees.secondaryName) && (
                <div
                  className={`mt-6 grid gap-4 ${
                    data.honorees.secondaryName ? "sm:grid-cols-2" : "mx-auto max-w-md"
                  }`}
                >
                  <div
                    className="rounded-xl border p-4"
                    style={{ borderColor: `${spec.accentColor}35` }}
                  >
                    <h3 className={`${spec.displayFontClass} text-2xl font-semibold`}>
                      {data.honorees.primaryName}
                    </h3>
                    {data.honorees.primarySubtext && (
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                        {data.honorees.primarySubtext}
                      </p>
                    )}
                  </div>
                  {data.honorees.secondaryName && (
                    <div
                      className="rounded-xl border p-4"
                      style={{ borderColor: `${spec.accentColor}35` }}
                    >
                      <h3 className={`${spec.displayFontClass} text-2xl font-semibold`}>
                        {data.honorees.secondaryName}
                      </h3>
                      {data.honorees.secondarySubtext && (
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                          {data.honorees.secondarySubtext}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {data.itinerary.length > 0 && (
            <section className="mt-12">
              <div className="mb-6 text-center">
                {isIllustratedPoster && <HairlineDivider color={spec.accentColor} className="mb-3" />}
                <p
                  className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                  style={{ color: spec.accentColor }}
                >
                  The Celebrations
                </p>
                <h2 className={`${spec.displayFontClass} mt-1 text-3xl font-semibold sm:text-4xl`}>
                  Schedule & Venues
                </h2>
              </div>
              <ItineraryTimeline
                items={data.itinerary}
                accentColor={spec.accentColor}
                textColor={spec.textColor}
                mutedColor={spec.mutedColor}
                surfaceColor={spec.surfaceColor}
                borderColor={spec.borderColor}
                layout={spec.itineraryLayout}
                forceSingleColumn={isForcedMobile}
              />
            </section>
          )}

          <section className="mt-10 space-y-6">
            <VenueConciergeBlock
              venue={data.venue}
              accentColor={spec.accentColor}
              textColor={spec.textColor}
              mutedColor={spec.mutedColor}
              surfaceColor={spec.surfaceColor}
              borderColor={spec.borderColor}
              forceSingleColumn={isForcedMobile}
            />
            <DressCodeBlock
              dressCode={data.dressCode}
              accentColor={spec.accentColor}
              textColor={spec.textColor}
              mutedColor={spec.mutedColor}
              surfaceColor={spec.surfaceColor}
              borderColor={spec.borderColor}
              swatchShape={spec.swatchShape}
            />
          </section>

          <section className="mt-12 text-center">
            <p
              className="font-sans-montserrat mb-4 text-[10px] font-semibold tracking-[0.28em] uppercase"
              style={{ color: spec.accentColor }}
            >
              Counting Down Together
            </p>
            <CountdownTimer
              targetIso={data.primaryDateISO}
              variant={spec.countdownVariant}
              accentColor={spec.accentColor}
              textColor={spec.textColor}
              surfaceColor={spec.surfaceColor}
            />
          </section>

          <section className="mt-12">
            <WhatsAppRsvp
              data={data}
              accentColor={spec.accentColor}
              surfaceColor={spec.surfaceColor}
              textColor={spec.textColor}
              mutedColor={spec.mutedColor}
              borderColor={spec.borderColor}
              darkMode={spec.darkMode}
            />
          </section>

          {data.yaadeinGallery.enabled && (
            <section className="mt-10">
              <YaadeinGalleryBridge
                gallery={data.yaadeinGallery}
                accentColor={spec.accentColor}
                surfaceColor={spec.surfaceColor}
                textColor={spec.textColor}
                mutedColor={spec.mutedColor}
                borderColor={spec.borderColor}
                darkMode={spec.darkMode}
                forceSingleColumn={isForcedMobile}
              />
            </section>
          )}

          <footer
            className={`mt-14 text-center ${
              isIllustratedPoster
                ? "relative overflow-hidden rounded-2xl border px-6 py-10 shadow-md backdrop-blur-[2px]"
                : ""
            }`}
            style={
              isIllustratedPoster
                ? {
                    backgroundColor: "rgba(255, 253, 249, 0.88)",
                    borderColor: spec.borderColor,
                  }
                : undefined
            }
          >
            {isIllustratedPoster && spec.ornament === "mandala" && (
              <LotusMandalaSvg color={spec.accentColor} size={52} className="mx-auto mb-3 opacity-85" />
            )}
            <HairlineDivider color={spec.accentColor} className="mb-6" />
            <h3 className={`${spec.displayFontClass} text-3xl font-medium sm:text-4xl`}>
              {data.closing.heading}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: spec.mutedColor }}>
              {data.closing.note}
            </p>
            <p
              className={`${spec.scriptFontClass || "font-script-vibes"} mt-3 text-3xl`}
              style={{ color: spec.accentColor }}
            >
              {data.closing.signature}
            </p>
            <div className="mt-6">
              <ShareInviteButton
                title={data.headline}
                text={data.subheadline}
                accentColor={spec.accentColor}
                textColor={spec.textColor}
              />
            </div>
            {footerSlot}
          </footer>
        </ContentWrapper>

        <AudioPlayerPill
          key={data.audio.audioUrl ?? "preset"}
          enabled={data.audio.enabled}
          trackLabel={data.audio.trackLabel}
          audioUrl={data.audio.audioUrl}
          accentColor={spec.accentColor}
          bgColor={spec.darkMode ? spec.bgColor : "#FFFFFF"}
          textColor={spec.darkMode ? spec.textColor : spec.textColor}
          externalPlayingSignal={unveiled}
        />
      </div>
    </RevealOverlay>
  );
}
