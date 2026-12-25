"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Heart,
  MapPin,
  ExternalLink,
  CheckCircle2,
  X,
  Hotel,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";
import { gsap } from "gsap";

import type { TemplateProps, RsvpSubmission } from "../../core/types";
import { buildMapsLink } from "../../engine/LuxurySections";
import { RevealOverlay } from "../../engine/RevealOverlay";
import { resolveStory } from "../../core/story";


const DEFAULT_FRAME_BG = "/assets/templates/opening-videos/lavender-tulle-bg.webp";

// Architectural ink sketch illustration of French Provençal Château
const CHATEAU_SKETCH_URL =
  "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?auto=format&fit=crop&w=700&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
];

export function LavenderTulleRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-lavender-tulle");
  const isForcedMobile = viewportMode === "mobile";
  const ContentTag = viewportMode ? "article" : "main";
  const containerRef = useRef<HTMLElement | null>(null);

  // Lightbox Modal state
  const [lightboxImg, setLightboxImg] = useState<{ src: string; caption: string } | null>(null);

  // FAQ Accordion state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // RSVP Form state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [dietary, setDietary] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Live Countdown state
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const target = new Date(data.primaryDateISO).getTime();
    const updateCountdown = () => {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setTimeLeft({
        days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0"),
        hours: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0"),
        minutes: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0"),
        seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, "0"),
      });
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [data.primaryDateISO]);

  // Scroll reveal animations with IntersectionObserver & GSAP
  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    const sections = containerRef.current.querySelectorAll<HTMLElement>(".gsap-reveal-section");
    const staggerItems = containerRef.current.querySelectorAll<HTMLElement>(".gsap-stagger-item");

    sections.forEach((sec) => {
      gsap.set(sec, { opacity: 0, y: 32 });
    });

    staggerItems.forEach((item) => {
      gsap.set(item, { opacity: 0, y: 18 });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            const isStagger = target.classList.contains("gsap-stagger-item");
            gsap.to(target, {
              opacity: 1,
              y: 0,
              duration: isStagger ? 0.65 : 0.85,
              ease: "power2.out",
            });
            observer.unobserve(target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    staggerItems.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
    };
  }, []);

  // Couple names monogram (e.g., C & H)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "C"}&${parts[1][0] || "H"}`;
    }
    return "C&H";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "06 · 19 · 2027";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const yyyy = String(d.getFullYear());
    return `${mm} · ${dd} · ${yyyy}`;
  }, [data.primaryDateISO]);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setSubmitted(true);
    onRsvpSubmit?.({
      guestName: rsvpName,
      attending,
      guestCount: 1,
      selectedEventIds: ["wedding-day"],
      mealPreference: dietary || undefined,
      note: rsvpEmail ? `Email: ${rsvpEmail}` : undefined,
    });
  };

  // Timeline schedule events
  const timelineEvents = useMemo(() => {
    if (story.scheduleDays?.[0]?.events?.length) {
      return story.scheduleDays[0].events;
    }
    return [
      { time: "4:00 PM", title: "Welcome", description: "Chilled lavender rosé in the château courtyard." },
      { time: "4:45 PM", title: "Ceremony", description: "Exchange of vows in the blooming lavender parterre." },
      { time: "6:00 PM", title: "Cocktail", description: "Champagne, quartet, and canapés on the terrace lawn." },
      { time: "7:30 PM", title: "Dinner & Dance", description: "Candlelit orangery feast and starlit waltzes." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "May 2023 · Paris",
        title: "Tea in Saint-Germain",
        description: "A chance meeting at a quiet bookshop café turned into evening walks along the Seine.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "July 2026 · Luberon",
        title: "Among the Lavender",
        description: "At sunset in the Provençal hills, Henri asked Camille to begin their next chapter together.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[1], caption: "Sunset in the Luberon lavender rows" },
      { src: DEFAULT_STORY_IMAGES[0], caption: "Morning café in Saint-Germain" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Château de Valmer terrace gardens" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Camille & Henri romantic portrait" },
    ];
  }, []);

  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "lavender-tulle"}
      headline={data.headline}
      eyebrow={data.eyebrow || "YOU ARE CORDIALLY INVITED"}
      displayDate={data.displayDate}
      displayTime={data.displayTime}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#F6F2EE] font-sans-montserrat antialiased text-[#2A2033] selection:bg-[#EAE1F2] selection:text-[#352246] overflow-x-hidden">
        {/* Custom CSS Keyframes for Ambient Effects */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes tulleBreathe {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.015); }
          }
          @keyframes petalDrift {
            0% { transform: translateY(-10vh) translateX(0px) rotate(0deg); opacity: 0; }
            15% { opacity: 0.65; }
            85% { opacity: 0.5; }
            100% { transform: translateY(105vh) translateX(26px) rotate(190deg); opacity: 0; }
          }
          @keyframes pearlGlow {
            0%, 100% { opacity: 0.35; transform: scale(0.9); }
            50% { opacity: 0.85; transform: scale(1.15); }
          }
          @keyframes scrollBob {
            0%, 100% { transform: translateY(0px); opacity: 0.95; }
            50% { transform: translateY(5px); opacity: 1; }
          }
          .animate-tulle-breathe {
            animation: tulleBreathe 10s ease-in-out infinite;
          }
          .animate-petal {
            animation: petalDrift 13s linear infinite;
          }
          .animate-pearl-glow {
            animation: pearlGlow 4s ease-in-out infinite;
          }
          .animate-scroll-bob {
            animation: scrollBob 2.4s ease-in-out infinite;
          }
        ` }} />

        {/* Persistent 4-Sided Lavender Tulle & Embroidered Pearl Floral Frame Background */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F6F2EE]" aria-hidden="true">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-multiply animate-tulle-breathe"
            style={{
              backgroundImage: `url(${DEFAULT_FRAME_BG})`,
            }}
          />
          {/* Subtle ambient lighting scrim */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#F6F2EE]/80 via-transparent to-[#F6F2EE]/90" />

          {/* Drifting Lilac Petals & Glowing Pearl Sparkles */}
          <span className="animate-pearl-glow absolute top-[18%] left-[12%] w-2 h-2 rounded-full bg-[#FDFBF9] shadow-sm" />
          <span className="animate-pearl-glow absolute top-[24%] right-[12%] w-2 h-2 rounded-full bg-[#FDFBF9] shadow-sm" style={{ animationDelay: "1.5s" }} />
          <span className="animate-pearl-glow absolute bottom-[20%] left-[14%] w-2 h-2 rounded-full bg-[#FDFBF9] shadow-sm" style={{ animationDelay: "2.5s" }} />
          <span className="animate-petal absolute left-[22%] w-2.5 h-3.5 rounded-full bg-[#B8A1CE]/55" style={{ animationDelay: "0s" }} />
          <span className="animate-petal absolute left-[74%] w-2 h-3 rounded-full bg-[#4A315E]/25" style={{ animationDelay: "4s" }} />
        </div>

        {/* Floating Top Right RSVP Pill */}
        <div className="fixed top-3 right-3 z-30 flex items-center gap-2">
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#4A315E] text-white px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-widest shadow-md hover:bg-[#674B7D] transition-all hover:scale-105 active:scale-95"
          >
            RSVP
          </a>
        </div>

        {/* Continuous Mobile Stationery Flow */}
        <ContentTag
          ref={containerRef as any}
          className={`relative z-10 mx-auto px-4 pt-16 pb-24 flex flex-col gap-8 ${
            isForcedMobile ? "w-full max-w-[340px]" : "w-full max-w-[340px] sm:max-w-[360px]"
          }`}
        >
          {/* 1. HERO SECTION */}
          <section
            id="hero"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#D5CBD9]/70 bg-[#FDFBF9]/90 shadow-md backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D5CBD9]/50" />

            <span className="relative z-10 font-sans-montserrat text-[10px] sm:text-[11px] font-semibold uppercase text-[#594D63] tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <h1 className="relative z-10 font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#4A315E]">
              {data.headline ? (
                (() => {
                  const parts = data.headline.split(/&|and|\+/i);
                  if (parts.length >= 2) {
                    return (
                      <>
                        {parts[0].trim()}
                        <br />
                        <span className="font-script-vibes text-3xl sm:text-4xl text-[#594D63]">&amp;</span>
                        <br />
                        {parts[1].trim()}
                      </>
                    );
                  }
                  return data.headline;
                })()
              ) : (
                <>
                  Camille
                  <br />
                  <span className="font-script-vibes text-3xl sm:text-4xl text-[#594D63]">&amp;</span>
                  <br />
                  Henri
                </>
              )}
            </h1>

            <p className="relative z-10 font-serif-cormorant italic text-lg text-[#594D63]">
              {data.subheadline || "Invite you to celebrate their marriage"}
            </p>

            <span className="relative z-10 font-serif-cormorant text-xl font-semibold text-[#4A315E] tracking-widest tabular-nums py-1 border-y border-[#D5CBD9]/70 px-6">
              {formattedDate}
            </span>

            {/* Architectural Ink Sketch */}
            <div className="relative z-10 my-1 w-44 h-28 overflow-hidden rounded-md flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={CHATEAU_SKETCH_URL}
                alt={data.venue.name}
                className="w-full h-full object-cover mix-blend-multiply opacity-90 rounded"
              />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-1">
              <span className="font-serif-cormorant text-2xl font-semibold text-[#4A315E]">{data.venue.name}</span>
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#594D63] tracking-widest">
                {data.venue.city || "Provence, France"}
              </span>
            </div>

            <a
              href="#countdown"
              className="relative z-10 animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#4A315E] hover:opacity-80 transition-opacity"
              aria-label="Scroll for details"
            >
              <span className="font-sans-montserrat text-[9.5px] font-semibold uppercase tracking-widest">Scroll For Details</span>
              <ChevronDown className="h-4 w-4" />
            </a>
          </section>

          {/* 2. COUNTDOWN SECTION */}
          <section
            id="countdown"
            className="gsap-reveal-section p-5 rounded-xl border border-[#D5CBD9]/70 bg-[#FDFBF9]/95 flex flex-col items-center text-center gap-3 shadow-sm"
          >
            <div className="w-16 h-px bg-[#D5CBD9]" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#594D63] tracking-[0.24em]">
              Counting Down
            </span>

            <div className="grid grid-cols-4 w-full border-y border-[#D5CBD9]/80 py-3">
              <div className="flex flex-col items-center border-r border-[#D5CBD9]/60">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#4A315E] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#594D63]">Days</span>
              </div>
              <div className="flex flex-col items-center border-r border-[#D5CBD9]/60">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#4A315E] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#594D63]">Hrs</span>
              </div>
              <div className="flex flex-col items-center border-r border-[#D5CBD9]/60">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#4A315E] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#594D63]">Min</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#4A315E] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#594D63]">Sec</span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section p-5 rounded-xl border border-[#D5CBD9]/70 bg-[#FDFBF9]/90 flex flex-col items-center text-center gap-6 shadow-sm"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
                Paris To Provence
              </span>
              <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#4A315E]">Our Story</h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2">
                <div className="w-48 rounded-t-full border border-[#D5CBD9] p-1.5 bg-[#F6F2EE] shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full aspect-[4/3] object-cover rounded-t-full"
                  />
                </div>
                <span className="font-sans-montserrat text-[9.5px] font-semibold uppercase text-[#6B6275] tracking-widest mt-1">
                  {moment.tag}
                </span>
                <h3 className="font-serif-cormorant text-2xl font-medium text-[#4A315E]">{moment.title}</h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#594D63] max-w-[260px]">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section p-5 rounded-xl border border-[#D5CBD9]/70 bg-[#FDFBF9]/90 flex flex-col items-center text-center gap-4 shadow-sm"
          >
            <div className="w-16 h-px bg-[#D5CBD9]" />
            <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#4A315E]">Gallery</h2>

            <div className="grid grid-cols-2 gap-2.5 w-full">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="group rounded-lg border border-[#D5CBD9] bg-[#F6F2EE] p-1 overflow-hidden transition-transform hover:scale-103 active:scale-97 cursor-pointer"
                  aria-label={`View ${item.caption}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full aspect-[3/4] object-cover rounded-md group-hover:opacity-90 transition-opacity"
                  />
                </button>
              ))}
            </div>
            <p className="font-sans-montserrat text-[9.5px] uppercase tracking-widest text-[#6B6275] opacity-75">
              Tap any photo to expand
            </p>
          </section>

          {/* 5. THE DAY / TIMELINE SECTION */}
          <section
            id="events"
            className="gsap-reveal-section p-5 rounded-xl border border-[#D5CBD9]/70 bg-[#FDFBF9]/90 flex flex-col items-center gap-5 shadow-sm"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#4A315E]">The Day</h2>
              <p className="font-serif-cormorant italic text-sm text-[#594D63]">From garden champagne to starlit waltzes.</p>
            </div>

            <div className="relative w-full flex flex-col gap-5 py-2">
              {/* Center Hairline */}
              <div
                className="pointer-events-none absolute left-1/2 top-0 bottom-0 w-px bg-[#D5CBD9] -translate-x-1/2"
                aria-hidden="true"
              />

              {timelineEvents.map((ev, idx) => (
                <div key={idx} className="gsap-stagger-item grid grid-cols-12 items-start gap-1">
                  <div className="col-span-5 text-right pr-2">
                    <span className="font-serif-cormorant text-lg font-semibold text-[#594D63] tabular-nums">
                      {ev.time}
                    </span>
                  </div>
                  <div className="col-span-2 flex justify-center pt-0.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FDFBF9] border border-[#D5CBD9] text-[#4A315E] shadow-2xs">
                      <Heart className="w-2.5 h-2.5 fill-current" />
                    </span>
                  </div>
                  <div className="col-span-5 pl-2 flex flex-col gap-0.5">
                    <h3 className="font-sans-montserrat text-xs font-bold uppercase tracking-wider text-[#4A315E]">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-tight text-[#594D63]">
                      {ev.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. DRESS CODE SECTION */}
          <section
            id="dresscode"
            className="gsap-reveal-section"
          >
            <div className="relative rounded-xl border border-[#D5CBD9] bg-[#EFE9E4]/80 p-5 text-center flex flex-col items-center gap-2.5 shadow-sm">
              <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D5CBD9]/60" />

              <span className="relative z-10 inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D5CBD9] bg-[#FDFBF9] font-script-vibes text-2xl font-normal text-[#4A315E] shadow-xs">
                {monogram}
              </span>
              <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
                Dress Code
              </span>
              <h2 className="relative z-10 font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#4A315E]">
                {data.dressCode?.title || "Château Black Tie"}
              </h2>
              <p className="relative z-10 font-sans-montserrat text-xs text-[#594D63] leading-relaxed max-w-[260px]">
                {data.dressCode?.note ||
                  "Evening gowns and tailored tuxedos in soft lilac, plum, pearl, and silver hues."}
              </p>
              <div className="relative z-10 flex items-center gap-2 pt-1">
                {(data.dressCode?.swatches || ["#4A315E", "#B8A1CE", "#6B6275", "#FDFBF9"]).map((hex, i) => (
                  <span
                    key={i}
                    className="w-6 h-6 rounded-full border border-[#D5CBD9] shadow-xs"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 7. VENUE & TRAVEL SECTION */}
          <section
            id="venue"
            className="gsap-reveal-section"
          >
            <div className="relative rounded-xl border border-[#D5CBD9] bg-[#FDFBF9]/95 p-5 text-center flex flex-col items-center gap-3.5 shadow-sm">
              <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D5CBD9]/60" />

              <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
                Venue &amp; Travel
              </span>
              <h2 className="relative z-10 font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#4A315E]">
                {data.venue.name}
              </h2>
              <div className="relative z-10 w-full aspect-video overflow-hidden rounded-md border border-[#D5CBD9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={DEFAULT_STORY_IMAGES[2]}
                  alt={data.venue.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="relative z-10 font-sans-montserrat text-xs leading-relaxed text-[#594D63]">
                {data.venue.addressLine1}
                {data.venue.addressLine2 ? `, ${data.venue.addressLine2}` : ""}
                {data.venue.city ? ` · ${data.venue.city}` : ""}. Shuttles from Aix-en-Provence depart at 3:00 PM.
              </p>
              <a
                href={buildMapsLink(data.venue.mapQueryOrUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#4A315E] bg-[#FDFBF9] text-[#4A315E] px-4 py-1.5 font-sans-montserrat text-xs font-semibold uppercase tracking-wider hover:bg-[#4A315E] hover:text-white transition-all shadow-xs"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Open Map</span>
              </a>
            </div>
          </section>

          {/* 8. ACCOMMODATIONS SECTION (Included per confirmed plan) */}
          {story.hotels?.length > 0 && (
            <section
              id="accommodations"
              className="gsap-reveal-section"
            >
              <div className="relative rounded-xl border border-[#D5CBD9] bg-[#FDFBF9]/95 p-5 text-center flex flex-col items-center gap-3.5 shadow-sm">
                <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D5CBD9]/60" />

                <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
                  Where to Rest
                </span>
                <h2 className="relative z-10 font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#4A315E]">
                  Accommodations
                </h2>

                <div className="relative z-10 w-full space-y-3 text-left">
                  {story.hotels.map((hotel, idx) => (
                    <div
                      key={idx}
                      className="gsap-stagger-item rounded-lg border border-[#D5CBD9]/70 bg-[#F6F2EE] p-3 text-xs flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-cormorant text-lg font-semibold text-[#4A315E]">{hotel.name}</span>
                        <span className="font-sans-montserrat text-[9.5px] uppercase font-bold text-[#6B6275] tracking-wider">{hotel.tag}</span>
                      </div>
                      <p className="font-sans-montserrat text-[11px] text-[#594D63] leading-relaxed">{hotel.description}</p>
                      {hotel.bookingNote && (
                        <span className="font-sans-montserrat text-[10px] font-medium text-[#4A315E] pt-0.5">
                          {hotel.bookingNote}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 9. FAQS SECTION (Included per confirmed plan) */}
          {story.faqs?.length > 0 && (
            <section
              id="faqs"
              className="gsap-reveal-section"
            >
              <div className="relative rounded-xl border border-[#D5CBD9] bg-[#FDFBF9]/95 p-5 text-center flex flex-col items-center gap-3 shadow-sm">
                <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D5CBD9]/60" />

                <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
                  Good To Know
                </span>
                <h2 className="relative z-10 font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#4A315E]">
                  Questions &amp; Answers
                </h2>

                <div className="relative z-10 w-full space-y-2 text-left">
                  {story.faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div
                        key={idx}
                        className="gsap-stagger-item overflow-hidden rounded-lg border border-[#D5CBD9]/70 bg-[#F6F2EE]"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#4A315E]"
                        >
                          <span className="font-sans-montserrat text-xs">{faq.question}</span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="border-t border-[#D5CBD9]/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#594D63] font-sans-montserrat">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 10. RSVP SECTION */}
          <section
            id="rsvp"
            className="gsap-reveal-section"
          >
            <div className="relative rounded-xl border border-[#D5CBD9] bg-[#FDFBF9]/95 p-5 flex flex-col gap-4 shadow-sm">
              <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D5CBD9]/60" />

              <div className="relative z-10 text-center flex flex-col items-center gap-1">
                <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
                  {data.rsvp.deadlineText || "Reply By May 1"}
                </span>
                <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#4A315E]">R.S.V.P.</h2>
              </div>

              {!submitted ? (
                <form onSubmit={handleRsvpSubmit} className="relative z-10 flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#2A2033]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Claire Beaumont"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      className="w-full rounded border border-[#D5CBD9] bg-[#F6F2EE] px-3 py-2 text-xs text-[#2A2033] placeholder:text-[#594D63]/70 focus:border-[#4A315E] focus:outline-hidden font-sans-montserrat"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#2A2033]">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="claire@example.com"
                      value={rsvpEmail}
                      onChange={(e) => setRsvpEmail(e.target.value)}
                      className="w-full rounded border border-[#D5CBD9] bg-[#F6F2EE] px-3 py-2 text-xs text-[#2A2033] placeholder:text-[#594D63]/70 focus:border-[#4A315E] focus:outline-hidden font-sans-montserrat"
                    />
                  </label>

                  <fieldset className="flex flex-col gap-1">
                    <legend className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#2A2033] mb-1">
                      Attendance
                    </legend>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAttending("yes")}
                        className={`flex items-center justify-center rounded-full border py-2 text-xs font-semibold uppercase transition-all font-sans-montserrat ${
                          attending === "yes"
                            ? "border-[#4A315E] bg-[#4A315E] text-white"
                            : "border-[#D5CBD9] bg-[#F6F2EE] text-[#2A2033]"
                        }`}
                      >
                        Accepts
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttending("no")}
                        className={`flex items-center justify-center rounded-full border py-2 text-xs font-semibold uppercase transition-all font-sans-montserrat ${
                          attending === "no"
                            ? "border-[#4A315E] bg-[#4A315E] text-white"
                            : "border-[#D5CBD9] bg-[#F6F2EE] text-[#2A2033]"
                        }`}
                      >
                        Declines
                      </button>
                    </div>
                  </fieldset>

                  <label className="flex flex-col gap-1">
                    <span className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#2A2033]">
                      Dietary or Song Note
                    </span>
                    <input
                      type="text"
                      placeholder="Allergies or favorite song"
                      value={dietary}
                      onChange={(e) => setDietary(e.target.value)}
                      className="w-full rounded border border-[#D5CBD9] bg-[#F6F2EE] px-3 py-2 text-xs text-[#2A2033] placeholder:text-[#594D63]/70 focus:border-[#4A315E] focus:outline-hidden font-sans-montserrat"
                    />
                  </label>

                  <button
                    type="submit"
                    className="mt-1 w-full inline-flex items-center justify-center rounded-full bg-[#4A315E] text-white py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest hover:bg-[#674B7D] transition-colors shadow-xs"
                  >
                    Confirm Response
                  </button>
                </form>
              ) : (
                <div className="relative z-10 text-center flex flex-col items-center gap-2 py-4">
                  <CheckCircle2 className="w-8 h-8 text-[#4A315E]" />
                  <h3 className="font-serif-cormorant text-2xl font-semibold text-[#4A315E]">
                    Merci, {rsvpName || "Guest"}
                  </h3>
                  <p className="font-sans-montserrat text-xs text-[#594D63] leading-relaxed max-w-[240px]">
                    {attending === "yes"
                      ? "Your RSVP has been recorded. We cannot wait to celebrate with you in Provence."
                      : "We are sorry you cannot join us in Provence, and will be thinking of you."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="font-sans-montserrat text-[11px] font-semibold uppercase text-[#4A315E] underline underline-offset-4 mt-2"
                  >
                    Edit Response
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 11. CONTACT & FOOTER */}
          <section
            id="contact"
            className="gsap-reveal-section p-5 rounded-xl border-t border-[#D5CBD9] bg-[#FDFBF9]/80 text-center flex flex-col items-center gap-2 shadow-xs"
          >
            <div className="w-12 h-px bg-[#D5CBD9]" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#6B6275] tracking-[0.24em]">
              Questions &amp; Concierge
            </span>
            <a
              href="mailto:celebrate@camillehenri2027.com"
              className="font-sans-montserrat text-xs text-[#4A315E] underline underline-offset-4"
            >
              celebrate@camillehenri2027.com
            </a>
            <a
              href="tel:+33490550142"
              className="font-sans-montserrat text-xs text-[#4A315E] tabular-nums"
            >
              +33 4 90 55 01 42
            </a>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A315E] pt-2">
              {data.headline || "Camille & Henri"}
            </p>
          </section>
        </ContentTag>

        {/* Gallery Lightbox Modal */}
        <AnimatePresence>
          {lightboxImg && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxImg(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-sm rounded-xl border border-[#D5CBD9] bg-[#FDFBF9] p-4 flex flex-col gap-2 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-serif text-base font-semibold text-[#4A315E]">{lightboxImg.caption}</p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    aria-label="Close photo preview"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#D5CBD9] text-[#4A315E] hover:bg-[#F6F2EE] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-contain rounded-lg"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default LavenderTulleRomance;
