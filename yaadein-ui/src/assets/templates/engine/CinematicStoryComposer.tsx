"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ExternalLink,
  Gift,
  Globe,
  Hotel,
  MapPin,
  Music,
  Pause,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import type { InviteData, RevealStyle, RsvpSubmission } from "../core/types";
import { CountdownTimer } from "./CountdownTimer";
import { ShareInviteButton } from "./InteractiveRsvp";
import { YaadeinGalleryBridge } from "./YaadeinGalleryBridge";
import { buildMapsLink } from "./LuxurySections";
import { BotanicalSprigSvg } from "./Motifs";
import { RevealOverlay } from "./RevealOverlay";

export interface CinematicHotel {
  name: string;
  tag: string;
  description: string;
  imageUrl: string;
  bookingNote?: string;
}

export interface CinematicFaqItem {
  question: string;
  answer: string;
}

export interface CinematicStorySpec {
  id: string;
  accentColor: string;
  inkColor: string;
  mutedColor: string;
  deskColor?: string;
  /** Optional 5-6s one-shot reveal video (MP4/WebM) */
  revealVideoUrl?: string;
  /** Optional 5-6s looping hero video (MP4/WebM) */
  heroVideoUrl?: string;
  /** Optional 5-6s looping animated watercolor backdrop video */
  backgroundVideoUrl?: string;
  /** Cover reveal style: poster fade or 3D swinging French balcony doors */
  revealVariant?: "poster" | "balcony-doors";
  /** Subtle Ken Burns slow camera zoom on hero photo for video-like motion */
  heroKenBurns?: boolean;
  /** Door frame color for balcony-doors reveal */
  doorColor?: string;
  /** High-res poster/fallback image for the hero terrace */
  heroImageUrl: string;
  /** High-res poster/fallback watercolor wash background */
  backgroundImageUrl?: string;
  /** Editorial illustration/photo for the Venue chapter */
  venueImageUrl: string;
  /** Editorial dress-code photo */
  dressCodeImageUrl: string;
  /** Fanned Polaroid gallery images */
  galleryImages: string[];
  /** Day-tabbed schedule data */
  scheduleDays: Array<{
    day: string;
    events: Array<{ time: string; title: string; description: string }>;
  }>;
  womenAttire: string;
  menAttire: string;
  hotels: CinematicHotel[];
  faqs: CinematicFaqItem[];
  giftNote: string;
  directGiftDetails: string;
  chapterLabels: {
    countdownEyebrow: string;
    countdownScript: string;
    countdownQuote: string;
    whereScript: string;
    venueBlurb: string;
    galleryScript: string;
    galleryQuote: string;
    scheduleScript: string;
    dressScript: string;
    dressSubtitle: string;
    stayScript: string;
    giftScript: string;
    faqScript: string;
    closingScript: string;
    closingNote: string;
  };
}

type LangCode = "EN" | "IT" | "HI";

const LANG_COPY: Record<
  LangCode,
  {
    tapToOpen: string;
    forLabel: string;
    scrollCue: string;
    getDirections: string;
    openMaps: string;
    sendRsvp: string;
    rsvpHeading: string;
    attendingYes: string;
    attendingNo: string;
  }
> = {
  EN: {
    tapToOpen: "Tap to open",
    forLabel: "For",
    scrollCue: "SCROLL FOR MORE DETAILS",
    getDirections: "Get directions",
    openMaps: "Open in Google Maps",
    sendRsvp: "Send RSVP",
    rsvpHeading: "We can't wait!",
    attendingYes: "Joyfully accepts",
    attendingNo: "Regretfully declines",
  },
  IT: {
    tapToOpen: "Tocca per aprire",
    forLabel: "Per",
    scrollCue: "SCORRI PER I DETTAGLI",
    getDirections: "Indicazioni",
    openMaps: "Apri in Google Maps",
    sendRsvp: "Invia RSVP",
    rsvpHeading: "Non vediamo l'ora!",
    attendingYes: "Accetto con gioia",
    attendingNo: "Purtroppo non posso",
  },
  HI: {
    tapToOpen: "खोलने के लिए टैप करें",
    forLabel: "स्नेहिल निमंत्रण",
    scrollCue: "अधिक विवरण के लिए नीचे स्क्रॉल करें",
    getDirections: "दिशा-निर्देश",
    openMaps: "Google Maps में खोलें",
    sendRsvp: "RSVP भेजें",
    rsvpHeading: "हमें आपका इंतज़ार रहेगा!",
    attendingYes: "सहर्ष स्वीकार",
    attendingNo: "असमर्थ हैं",
  },
};

function ConfettiBurst({ active, color }: { active: boolean; color: string }) {
  if (!active) return null;
  const pieces = Array.from({ length: 24 }, (_, i) => i);
  const palette = [color, "#E5B94C", "#FFFFFF", "#7DA2C8", "#F4D5C7"];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center overflow-hidden" aria-hidden="true">
      {pieces.map((i) => {
        const angle = (i - 12) * 14;
        const drift = (i - 12) * 11;
        return (
          <motion.span
            key={i}
            initial={{ y: 10, x: 0, opacity: 1, rotate: 0 }}
            animate={{ y: 240, x: drift, opacity: 0, rotate: angle * 2 }}
            transition={{ duration: 1.6, delay: (i % 6) * 0.05, ease: "easeOut" }}
            className="h-2.5 w-1.5 rounded-xs"
            style={{ backgroundColor: palette[i % palette.length] }}
          />
        );
      })}
    </div>
  );
}

export function CinematicStoryComposer({
  data,
  spec,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: {
  data: InviteData;
  spec: CinematicStorySpec;
  mode?: "live" | "preview" | "edit";
  viewportMode?: "mobile" | "desktop";
  revealOverride?: RevealStyle;
  onRsvpSubmit?: (payload: RsvpSubmission) => void;
}) {
  const useOverrideReveal = Boolean(revealOverride && revealOverride !== "none");
  const skipCover =
    mode === "edit" || mode === "preview" || revealOverride === "none" || useOverrideReveal;
  const [opened, setOpened] = useState(skipCover);
  const [playingRevealVideo, setPlayingRevealVideo] = useState(false);
  const revealVideoRef = useRef<HTMLVideoElement | null>(null);

  const [lang, setLang] = useState<LangCode>("EN");
  const [langOpen, setLangOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [activePolaroid, setActivePolaroid] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showDirectGift, setShowDirectGift] = useState(false);
  const [activeHotel, setActiveHotel] = useState<CinematicHotel | null>(null);

  // Extended RSVP state
  const [guestName, setGuestName] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [dietary, setDietary] = useState<string[]>([]);
  const [mainCourse, setMainCourse] = useState("Vegetarian");
  const [songRequest, setSongRequest] = useState("");
  const [message, setMessage] = useState("");
  const [rsvpSent, setRsvpSent] = useState(false);

  const t = LANG_COPY[lang];
  const isForcedMobile = viewportMode === "mobile";
  const ContentTag = viewportMode ? "article" : "main";

  const handleTapToOpen = () => {
    if (spec.revealVideoUrl && revealVideoRef.current) {
      setPlayingRevealVideo(true);
      revealVideoRef.current.play().catch(() => setOpened(true));
    } else {
      setOpened(true);
    }
    if (data.audio.enabled && data.audio.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(data.audio.audioUrl);
        audioRef.current.loop = true;
      }
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const toggleMusic = () => {
    if (!data.audio.audioUrl) {
      setMusicPlaying((p) => !p);
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio(data.audio.audioUrl);
      audioRef.current.loop = true;
    }
    if (musicPlaying) {
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const toggleDietary = (item: string) => {
    setDietary((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    onRsvpSubmit?.({
      guestName: guestName.trim(),
      attending,
      guestCount: attending === "yes" ? guestCount : 0,
      selectedEventIds: data.itinerary.map((ev) => ev.id),
      mealPreference: mainCourse,
      note: [
        phone ? `${phoneCode} ${phone}` : "",
        email,
        dietary.length ? `Allergies: ${dietary.join(", ")}` : "",
        songRequest ? `Song: ${songRequest}` : "",
        message,
      ]
        .filter(Boolean)
        .join(" | "),
    });
    setRsvpSent(true);
  };

  const activeDay = spec.scheduleDays[activeDayIdx] ?? spec.scheduleDays[0];
  const polaroidRotations = useMemo(() => [-8, 5, -3, 7, -6, 4], []);

  const storyBody = (
    <div
      className="cinematic-paper-desk relative min-h-screen w-full overflow-x-hidden font-sans-jakarta"
      style={{ color: spec.inkColor }}
    >
      {/* Mirrored Desktop Hanging Watercolor Florals (hidden on mobile / 390px preview) */}
      {!isForcedMobile && (
        <>
          <BotanicalSprigSvg
            color={spec.accentColor}
            className="pointer-events-none fixed top-0 left-0 hidden h-56 w-56 opacity-45 lg:block"
          />
          <BotanicalSprigSvg
            color={spec.accentColor}
            flip
            className="pointer-events-none fixed top-0 right-0 hidden h-56 w-56 rotate-180 opacity-45 lg:block"
          />
        </>
      )}

      {/* Centered 390px Editorial Story Column */}
      <ContentTag
        className={`relative mx-auto min-h-screen w-full bg-white shadow-2xl ${
          isForcedMobile ? "" : "sm:max-w-[390px] sm:my-6 sm:rounded-[28px] sm:overflow-hidden"
        }`}
      >
        {/* Floating Language Pill */}
        <div className="fixed top-4 left-4 z-40">
          <button
            type="button"
            onClick={() => setLangOpen((o) => !o)}
            aria-label="Change language"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/60 bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-[#211E24] shadow-md backdrop-blur-md"
          >
            <Globe className="h-3.5 w-3.5" style={{ color: spec.accentColor }} />
            <span>{lang}</span>
          </button>
          {langOpen && (
            <div className="mt-1.5 w-28 overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl">
              {(["EN", "IT", "HI"] as LangCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setLang(code);
                    setLangOpen(false);
                  }}
                  className="block w-full cursor-pointer px-3 py-2 text-left text-xs font-medium hover:bg-[#F5F9FC]"
                >
                  {code === "EN" ? "English" : code === "IT" ? "Italiano" : "हिन्दी"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cover Reveal Overlay */}
        <AnimatePresence>
          {!opened && spec.revealVariant === "balcony-doors" && (
            <motion.div
              key="balcony-doors-cover"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { delay: 0.9, duration: 0.45 } }}
              className="fixed inset-0 z-50 flex overflow-hidden"
              style={{ perspective: "1200px" }}
            >
              {/* Left French Balcony Door */}
              <motion.div
                exit={{ rotateY: -92 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-full w-1/2 origin-left flex-col justify-between border-r-2 p-3 shadow-2xl"
                style={{
                  backgroundColor: spec.doorColor ?? "#1352A2",
                  borderColor: "#0B356D",
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="grid flex-1 grid-rows-3 gap-2 rounded-sm border-2 border-white/15 bg-gradient-to-br from-[#8FC5EC]/85 via-[#4E92CC]/75 to-[#1E63B3]/80 p-2">
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/15 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                </div>
                <div className="mt-3 h-28 rounded-sm border-2 border-[#0D3E7D] bg-[#0F4790]/90 shadow-inner" />
                <span className="absolute top-1/2 right-2.5 h-10 w-1.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F5DC99] to-[#B0832C] shadow-md" />
              </motion.div>

              {/* Right French Balcony Door */}
              <motion.div
                exit={{ rotateY: 92 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-full w-1/2 origin-right flex-col justify-between border-l-2 p-3 shadow-2xl"
                style={{
                  backgroundColor: spec.doorColor ?? "#1352A2",
                  borderColor: "#0B356D",
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="grid flex-1 grid-rows-3 gap-2 rounded-sm border-2 border-white/15 bg-gradient-to-bl from-[#8FC5EC]/85 via-[#4E92CC]/75 to-[#1E63B3]/80 p-2">
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/15 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                </div>
                <div className="mt-3 h-28 rounded-sm border-2 border-[#0D3E7D] bg-[#0F4790]/90 shadow-inner" />
                <span className="absolute top-1/2 left-2.5 h-10 w-1.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F5DC99] to-[#B0832C] shadow-md" />
              </motion.div>

              {/* Centered Invitation Medallion */}
              <motion.div
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white"
              >
                <div className="pointer-events-auto rounded-2xl border border-white/40 bg-[#0D325D]/65 px-7 py-6 shadow-2xl backdrop-blur-md">
                  <p className="font-sans-montserrat text-[10px] tracking-[0.3em] uppercase opacity-90">
                    {t.forLabel}
                  </p>
                  <h2 className="font-script-italianno mt-1 text-5xl drop-shadow-md">
                    {data.headline}
                  </h2>
                  <button
                    type="button"
                    onClick={handleTapToOpen}
                    className="mt-5 cursor-pointer rounded-full border border-white/80 bg-white px-7 py-2.5 text-xs font-semibold tracking-[0.22em] text-[#134684] uppercase shadow-xl transition-transform hover:scale-105"
                  >
                    {t.tapToOpen}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {!opened && spec.revealVariant !== "balcony-doors" && (
            <motion.div
              key="cinematic-cover"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.7 } }}
              className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#dce8f2]"
            >
              {spec.revealVideoUrl ? (
                <video
                  ref={revealVideoRef}
                  src={spec.revealVideoUrl}
                  poster={spec.heroImageUrl}
                  playsInline
                  muted
                  onEnded={() => setOpened(true)}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity ${
                    playingRevealVideo ? "opacity-100" : "opacity-90"
                  }`}
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={spec.heroImageUrl}
                  alt={data.headline}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-[#18293a]/40 backdrop-blur-[1px]" />

              <div className="relative z-10 flex flex-col items-center px-6 text-center text-white">
                <p className="font-sans-montserrat text-[10px] tracking-[0.3em] uppercase opacity-90">
                  {t.forLabel}
                </p>
                <h2 className="font-script-italianno mt-1 text-5xl drop-shadow-md">
                  {data.headline}
                </h2>
                <button
                  type="button"
                  onClick={handleTapToOpen}
                  className="mt-7 cursor-pointer rounded-full border border-white/80 bg-white/95 px-7 py-2.5 text-xs font-semibold tracking-[0.22em] text-[#1E3247] uppercase shadow-xl transition-transform hover:scale-105"
                >
                  {t.tapToOpen}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CHAPTER 0: Coastal Hero */}
        <section className="relative flex h-[680px] w-full flex-col items-center justify-between overflow-hidden px-6 py-16 text-center text-white">
          {spec.heroVideoUrl ? (
            <video
              src={spec.heroVideoUrl}
              poster={spec.heroImageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : spec.heroKenBurns ? (
            <motion.img
              src={spec.heroImageUrl}
              alt={data.headline}
              initial={{ scale: 1 }}
              animate={{ scale: 1.07 }}
              transition={{ duration: 12, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={spec.heroImageUrl}
              alt={data.headline}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#10263a]/45 via-[#10263a]/28 to-[#10263a]/55" />

          <div className="relative z-10 pt-8">
            <p className="font-sans-montserrat text-[10px] font-medium tracking-[0.32em] uppercase drop-shadow-sm opacity-95">
              {data.eyebrow}
            </p>
          </div>

          {spec.revealVariant === "balcony-doors" ? (
            <div className="relative z-10 flex flex-col items-center gap-2 pb-1">
              <h1 className="font-serif-playfair text-4xl font-medium tracking-wide drop-shadow-lg">
                {data.headline}
              </h1>
              <div className="flex items-center gap-2 opacity-85" aria-hidden="true">
                <span className="h-px w-8 bg-white/70" />
                <span className="text-[10px]">◆</span>
                <span className="h-px w-8 bg-white/70" />
              </div>
              <p className="font-sans-montserrat text-[11px] font-semibold tracking-[0.28em] uppercase drop-shadow-sm">
                {data.displayDate}
              </p>
              <div className="mt-2 flex flex-col items-center gap-1 opacity-85">
                <span className="font-sans-montserrat text-[9px] tracking-[0.26em] uppercase">
                  {t.scrollCue}
                </span>
                <ChevronDown className="h-4 w-4 animate-bounce" />
              </div>
            </div>
          ) : (
            <>
              <div className="relative z-10">
                <h1 className="font-serif-playfair text-4xl font-medium tracking-wide drop-shadow-md">
                  {data.headline}
                </h1>
                <p className="font-sans-montserrat mt-3 text-[11px] font-semibold tracking-[0.28em] uppercase opacity-95">
                  {data.displayDate}
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-1.5 pb-2">
                <span className="font-sans-montserrat text-[9px] tracking-[0.26em] uppercase opacity-85">
                  {t.scrollCue}
                </span>
                <ChevronDown className="h-4 w-4 animate-bounce opacity-85" />
              </div>
            </>
          )}
        </section>

        {/* Scrolling Body Over Animated Watercolor Wash */}
        <div
          className="azure-wash-animated relative w-full overflow-hidden bg-cover bg-center"
          style={
            spec.backgroundImageUrl
              ? { backgroundImage: `url(${spec.backgroundImageUrl})` }
              : undefined
          }
        >
          {spec.backgroundVideoUrl && (
            <video
              src={spec.backgroundVideoUrl}
              poster={spec.backgroundImageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
          )}

          <div className="relative z-10 space-y-16 px-6 py-16 text-center">
            {/* Countdown */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {spec.chapterLabels.countdownEyebrow}
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none" style={{ color: spec.inkColor }}>
                {spec.chapterLabels.countdownScript}
              </h2>
              <p className="mx-auto mt-2 mb-6 max-w-xs text-xs italic" style={{ color: spec.mutedColor }}>
                {spec.chapterLabels.countdownQuote}
              </p>
              <CountdownTimer
                targetIso={data.primaryDateISO}
                variant="editorial-hairline"
                accentColor={spec.accentColor}
                textColor={spec.inkColor}
              />
            </section>

            {/* Chapter I — Where */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                CHAPTER I · WHERE
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {spec.chapterLabels.whereScript}
              </h2>

              <div className="mx-auto my-5 overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.venueImageUrl}
                  alt={data.venue.name}
                  className="aspect-[4/3] w-full rounded-xl object-contain mix-blend-multiply"
                />
              </div>

              <h3 className="font-serif-playfair text-2xl italic">{data.venue.name}</h3>
              <p className="mt-1 text-xs" style={{ color: spec.mutedColor }}>
                {data.venue.addressLine1}
                {data.venue.addressLine2 ? `, ${data.venue.addressLine2}` : ""}
              </p>
              <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                {spec.chapterLabels.venueBlurb}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={buildMapsLink(data.venue.mapQueryOrUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[11px] font-semibold tracking-wider text-white uppercase shadow-sm transition-transform hover:scale-105"
                  style={{ backgroundColor: spec.accentColor }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {t.getDirections}
                </a>
                <a
                  href={buildMapsLink(data.venue.mapQueryOrUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border bg-white/80 px-4 py-2 text-[11px] font-semibold tracking-wider uppercase"
                  style={{ borderColor: `${spec.accentColor}60`, color: spec.accentColor }}
                >
                  <ExternalLink className="h-3 w-3" />
                  {t.openMaps}
                </a>
              </div>
            </section>

            {/* Chapter II — Fanned Polaroid Gallery */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                CHAPTER II · US
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {spec.chapterLabels.galleryScript}
              </h2>
              <p className="mt-1 mb-6 text-xs italic" style={{ color: spec.mutedColor }}>
                {spec.chapterLabels.galleryQuote}
              </p>

              <div className="relative mx-auto flex h-72 w-full max-w-[300px] items-center justify-center">
                {spec.galleryImages.slice(0, 6).map((url, idx) => {
                  const isActive = idx === activePolaroid;
                  const rot = isActive ? 0 : polaroidRotations[idx % polaroidRotations.length];
                  return (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setActivePolaroid(idx)}
                      aria-label={`View moment ${idx + 1}`}
                      className="absolute cursor-pointer rounded-sm border border-black/5 bg-white p-2 pb-6 shadow-xl transition-all duration-300"
                      style={{
                        transform: `rotate(${rot}deg) scale(${isActive ? 1.04 : 0.92})`,
                        zIndex: isActive ? 20 : 10 - idx,
                        opacity: isActive ? 1 : 0.85,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Memory ${idx + 1}`}
                        className="h-48 w-44 object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[10px] tracking-widest uppercase opacity-65">
                Tap card to cycle · {activePolaroid + 1}/{Math.min(spec.galleryImages.length, 6)}
              </p>
            </section>

            {/* Chapter III — Day-Tabbed Weekend Schedule */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                CHAPTER III · SCHEDULE
              </p>
              <h2 className="font-script-petit mt-1 text-2xl leading-snug">
                {spec.chapterLabels.scheduleScript}
              </h2>

              <div className="mt-5 inline-flex rounded-full border border-white/80 bg-white/70 p-1 shadow-xs">
                {spec.scheduleDays.map((d, idx) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setActiveDayIdx(idx)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-semibold transition-all ${
                      idx === activeDayIdx ? "text-white shadow-sm" : "text-[#425569]"
                    }`}
                    style={
                      idx === activeDayIdx ? { backgroundColor: spec.accentColor } : undefined
                    }
                  >
                    {d.day}
                  </button>
                ))}
              </div>

              {activeDay && (
                <div className="mt-4 space-y-3 text-left">
                  {activeDay.events.map((ev) => (
                    <div
                      key={ev.title}
                      className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-xs backdrop-blur-xs"
                    >
                      <span
                        className="text-[11px] font-bold tracking-widest uppercase"
                        style={{ color: spec.accentColor }}
                      >
                        {ev.time}
                      </span>
                      <h4 className="font-serif-playfair mt-1 text-xl">{ev.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                        {ev.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Chapter IV — Dress Code */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                CHAPTER IV · WHAT TO WEAR
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {spec.chapterLabels.dressScript}
              </h2>
              <p className="mt-1 text-xs italic" style={{ color: spec.mutedColor }}>
                {spec.chapterLabels.dressSubtitle}
              </p>

              <div className="mx-auto my-5 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.dressCodeImageUrl}
                  alt="Dress code inspiration"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl border border-white/80 bg-white/80 p-3.5">
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: spec.accentColor }}
                  >
                    Women
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed" style={{ color: spec.mutedColor }}>
                    {spec.womenAttire}
                  </p>
                </div>
                <div className="rounded-xl border border-white/80 bg-white/80 p-3.5">
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: spec.accentColor }}
                  >
                    Men
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed" style={{ color: spec.mutedColor }}>
                    {spec.menAttire}
                  </p>
                </div>
              </div>

              {data.dressCode && (
                <div className="mt-4">
                  <p className="text-[10px] tracking-[0.2em] uppercase opacity-75">
                    Suggested colors
                  </p>
                  <div className="mt-2.5 flex justify-center gap-3">
                    {data.dressCode.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-7 w-7 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Chapter V — Accommodations */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                CHAPTER V · WHERE TO STAY
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {spec.chapterLabels.stayScript}
              </h2>

              <div className="mt-6 space-y-4">
                {spec.hotels.map((hotel) => (
                  <div
                    key={hotel.name}
                    className="overflow-hidden rounded-2xl border border-white bg-white text-left shadow-sm"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hotel.imageUrl}
                      alt={hotel.name}
                      className="h-36 w-full object-cover"
                    />
                    <div className="p-4">
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.18em] uppercase"
                        style={{ color: spec.accentColor }}
                      >
                        <Hotel className="h-3 w-3" /> {hotel.tag}
                      </span>
                      <h4 className="font-serif-playfair mt-1 text-xl">{hotel.name}</h4>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                        {hotel.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveHotel(hotel)}
                        className="mt-3 cursor-pointer text-[11px] font-semibold underline underline-offset-4"
                        style={{ color: spec.accentColor }}
                      >
                        View details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Gift Registry */}
            <section className="rounded-2xl border border-white bg-white/85 p-6 shadow-xs">
              <Gift className="mx-auto h-6 w-6" style={{ color: spec.accentColor }} />
              <p
                className="font-sans-montserrat mt-2 text-[10px] font-semibold tracking-[0.26em] uppercase"
                style={{ color: spec.accentColor }}
              >
                WITH GRATITUDE
              </p>
              <h2 className="font-script-italianno mt-1 text-4xl">
                {spec.chapterLabels.giftScript}
              </h2>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                {spec.giftNote}
              </p>
              <button
                type="button"
                onClick={() => setShowDirectGift((s) => !s)}
                className="mt-4 cursor-pointer rounded-full border px-4 py-1.5 text-[11px] font-semibold"
                style={{ borderColor: `${spec.accentColor}65`, color: spec.accentColor }}
              >
                {showDirectGift ? "Hide contribution details" : "Prefer to contribute directly?"}
              </button>
              {showDirectGift && (
                <p
                  className="mt-3 rounded-xl bg-[#F4F8FC] p-3 text-xs font-medium"
                  style={{ color: spec.inkColor }}
                >
                  {spec.directGiftDetails}
                </p>
              )}
            </section>

            {/* FAQ Accordion */}
            <section className="text-left">
              <div className="mb-4 text-center">
                <p
                  className="font-sans-montserrat text-[10px] font-semibold tracking-[0.26em] uppercase"
                  style={{ color: spec.accentColor }}
                >
                  GOOD TO KNOW
                </p>
                <h2 className="font-script-italianno mt-1 text-4xl">
                  {spec.chapterLabels.faqScript}
                </h2>
              </div>
              <div className="space-y-2.5">
                {spec.faqs.map((faq, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.question}
                      className="overflow-hidden rounded-xl border border-white bg-white/85"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-semibold"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            open ? "rotate-180" : ""
                          }`}
                          style={{ color: spec.accentColor }}
                        />
                      </button>
                      {open && (
                        <p className="border-t border-black/5 px-4 py-3 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Closing Note */}
            <section>
              <h2 className="font-script-italianno text-5xl">{spec.chapterLabels.closingScript}</h2>
              <p className="mx-auto mt-2 max-w-xs text-xs italic" style={{ color: spec.mutedColor }}>
                {spec.chapterLabels.closingNote}
              </p>
              <div className="mt-4">
                <ShareInviteButton
                  title={data.headline}
                  text={data.subheadline}
                  accentColor={spec.accentColor}
                  textColor={spec.inkColor}
                />
              </div>
            </section>

            {/* Rich RSVP Form with Confetti */}
            <section className="relative overflow-hidden rounded-2xl border border-white bg-white/92 p-6 text-left shadow-md">
              <ConfettiBurst active={rsvpSent} color={spec.accentColor} />
              <div className="text-center">
                <h2 className="font-serif-playfair text-2xl font-medium">RSVP</h2>
                <p className="font-script-italianno text-3xl" style={{ color: spec.accentColor }}>
                  {t.rsvpHeading}
                </p>
                <p className="text-[11px]" style={{ color: spec.mutedColor }}>
                  {data.rsvp.deadlineText}
                </p>
              </div>

              {rsvpSent ? (
                <div className="mt-5 rounded-xl bg-[#F4F8FC] p-5 text-center">
                  <Sparkles className="mx-auto h-7 w-7" style={{ color: spec.accentColor }} />
                  <h4 className="font-serif-playfair mt-2 text-xl">
                    Grazie, {guestName}!
                  </h4>
                  <p className="mt-1 text-xs" style={{ color: spec.mutedColor }}>
                    Your RSVP has been received.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSent(false)}
                    className="mt-3 cursor-pointer text-[11px] font-semibold underline"
                    style={{ color: spec.accentColor }}
                  >
                    Update response
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-3 text-xs">
                  <div>
                    <label htmlFor="cinematic-rsvp-name" className="mb-1 block font-semibold">
                      Full name *
                    </label>
                    <input
                      id="cinematic-rsvp-name"
                      name="rsvpName"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-black/15 px-3 py-2 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cinematic-rsvp-phone" className="mb-1 block font-semibold">
                      Phone number
                    </label>
                    <div className="flex gap-2">
                      <select
                        aria-label="Country code"
                        value={phoneCode}
                        onChange={(e) => setPhoneCode(e.target.value)}
                        className="rounded-lg border border-black/15 bg-white px-2 py-2"
                      >
                        <option value="+91">🇮🇳 +91</option>
                        <option value="+39">🇮🇹 +39</option>
                        <option value="+1">🇺🇸 +1</option>
                        <option value="+44">🇬🇧 +44</option>
                      </select>
                      <input
                        id="cinematic-rsvp-phone"
                        name="rsvpPhone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="flex-1 rounded-lg border border-black/15 px-3 py-2 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cinematic-rsvp-email" className="mb-1 block font-semibold">
                      Email
                    </label>
                    <input
                      id="cinematic-rsvp-email"
                      name="rsvpEmail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-black/15 px-3 py-2 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(["yes", "no"] as const).map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => setAttending(choice)}
                        className={`cursor-pointer rounded-lg border px-2 py-2 font-semibold ${
                          attending === choice ? "text-white" : "bg-white text-[#211E24]"
                        }`}
                        style={
                          attending === choice
                            ? { backgroundColor: spec.accentColor, borderColor: spec.accentColor }
                            : { borderColor: "rgba(0,0,0,0.15)" }
                        }
                      >
                        {choice === "yes" ? t.attendingYes : t.attendingNo}
                      </button>
                    ))}
                  </div>
                  {attending === "yes" && (
                    <>
                      <div className="flex items-center justify-between rounded-lg border border-black/10 px-3 py-2">
                        <span className="font-semibold">Guests</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="h-6 w-6 cursor-pointer rounded-full border"
                          >
                            −
                          </button>
                          <span className="w-4 text-center font-bold">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                            className="h-6 w-6 cursor-pointer rounded-full border"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="mb-1 block font-semibold">Dietary / Allergies</span>
                        <div className="flex flex-wrap gap-1.5">
                          {["Nut-free", "Gluten-free", "Dairy-free", "Halal", "Jain"].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleDietary(opt)}
                              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                                dietary.includes(opt) ? "text-white" : "bg-white"
                              }`}
                              style={
                                dietary.includes(opt)
                                  ? { backgroundColor: spec.accentColor, borderColor: spec.accentColor }
                                  : { borderColor: "rgba(0,0,0,0.15)" }
                              }
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="cinematic-course" className="mb-1 block font-semibold">
                          Main Course
                        </label>
                        <select
                          id="cinematic-course"
                          value={mainCourse}
                          onChange={(e) => setMainCourse(e.target.value)}
                          className="w-full rounded-lg border border-black/15 bg-white px-3 py-2"
                        >
                          <option>Vegetarian</option>
                          <option>Vegan</option>
                          <option>Grilled Fish</option>
                          <option>Roast Chicken</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="cinematic-song" className="mb-1 block font-semibold">
                          Song Request
                        </label>
                        <input
                          id="cinematic-song"
                          value={songRequest}
                          onChange={(e) => setSongRequest(e.target.value)}
                          placeholder="What gets you on the dance floor?"
                          className="w-full rounded-lg border border-black/15 px-3 py-2 outline-none"
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label htmlFor="cinematic-msg" className="mb-1 block font-semibold">
                      Note for the Couple
                    </label>
                    <textarea
                      id="cinematic-msg"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write a warm wish..."
                      className="w-full rounded-lg border border-black/15 px-3 py-2 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-full py-2.5 text-xs font-semibold tracking-[0.2em] text-white uppercase shadow-md transition-transform hover:scale-[1.01]"
                    style={{ backgroundColor: spec.accentColor }}
                  >
                    {t.sendRsvp}
                  </button>
                </form>
              )}
            </section>

            {/* Optional Yaadein Gallery Add-On (OFF by default in standalone mode) */}
            {data.yaadeinGallery.enabled && (
              <YaadeinGalleryBridge
                gallery={data.yaadeinGallery}
                accentColor={spec.accentColor}
                surfaceColor="#FFFFFF"
                textColor={spec.inkColor}
                mutedColor={spec.mutedColor}
                borderColor={`${spec.accentColor}35`}
              />
            )}

            <footer className="pb-10 text-center text-[10px] tracking-widest uppercase opacity-65">
              Made with love · Yaadein Invites
            </footer>
          </div>
        </div>

        {/* Floating Music Toggle */}
        {data.audio.enabled && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicPlaying ? "Mute music" : "Play music"}
            className="fixed right-4 bottom-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#1C2836] text-white shadow-xl transition-transform hover:scale-105"
          >
            {musicPlaying ? (
              <Volume2 className="h-4 w-4 animate-pulse" />
            ) : (
              <Music className="h-4 w-4" />
            )}
            {musicPlaying && <Pause className="sr-only" />}
          </button>
        )}

        {/* Hotel Details Modal */}
        {activeHotel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-xs overflow-hidden rounded-2xl bg-white shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeHotel.imageUrl} alt={activeHotel.name} className="h-40 w-full object-cover" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-serif-playfair text-xl">{activeHotel.name}</h4>
                  <button
                    type="button"
                    aria-label="Close hotel details"
                    onClick={() => setActiveHotel(null)}
                    className="cursor-pointer rounded-full p-1 hover:bg-black/5"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase" style={{ color: spec.accentColor }}>
                  {activeHotel.tag}
                </p>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                  {activeHotel.description}
                </p>
                {activeHotel.bookingNote && (
                  <p className="mt-3 rounded-lg bg-[#F4F8FC] p-2.5 text-[11px] font-medium">
                    {activeHotel.bookingNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </ContentTag>
    </div>
  );

  if (useOverrideReveal && revealOverride) {
    return (
      <RevealOverlay
        key={`${revealOverride}-${data.openingVideo?.videoId ?? "default"}`}
        styleType={revealOverride}
        headline={data.headline}
        eyebrow={data.eyebrow}
        monogram={data.honorees.monogram || "✦"}
        displayDate={data.displayDate}
        displayTime={data.displayTime}
        photoUrl={data.honorees.photoUrl}
        openingVideoId={data.openingVideo?.videoId}
        bgColor={spec.doorColor || spec.accentColor}
        accentColor="#FFFFFF"
        textColor="#FFFFFF"
        autoSkipInEdit={mode === "edit" || mode === "preview"}
        onUnveil={() => {
          if (data.audio.enabled && data.audio.audioUrl) {
            if (!audioRef.current) {
              audioRef.current = new Audio(data.audio.audioUrl);
              audioRef.current.loop = true;
            }
            audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
          }
        }}
      >
        {storyBody}
      </RevealOverlay>
    );
  }

  return storyBody;
}
