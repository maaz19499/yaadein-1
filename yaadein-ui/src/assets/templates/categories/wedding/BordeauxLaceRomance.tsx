"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Heart,
  MapPin,
  CheckCircle2,
  X,
  Hotel,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { gsap } from "gsap";

import type { TemplateProps } from "../../core/types";
import { buildMapsLink } from "../../engine/LuxurySections";
import { RevealOverlay } from "../../engine/RevealOverlay";
import { resolveStory } from "../../core/story";

// Local high-res imagery matching the Florence velvet oxblood & lace aesthetic
const DEFAULT_FRAME_BG = "/assets/templates/opening-videos/bordeaux-lace-bg.webp";

const DEFAULT_STORY_IMAGES = [
  "https://lh3.googleusercontent.com/aida/ALJJyrDbcIhF9VtgIcbCzuAQldim6O-NAbfq220OSHK6glWA5NDMQ6PKueGvLqDDVM5FEv73RGL4hEUfuEn9AaNij-obUwyHtZSJzdYD2bWWpdhYGYpUBTRe1VFaEvS1B7XVldAdeZXCfygvhwgTZCHZULWL_vQzPXfd5xjvB8F2PnADneOx4JKqJg2xuyU_qSDIn_at2jxMa7bVTDsvYUqP2xDS2yPaX940l6UBRgwMRtDifIglsjIitdUwUw",
  "https://lh3.googleusercontent.com/aida/ALJJyrBWlqX9M3iFj18wr95zxJ1OSW1Slbjd1IwbHB1TWAr-kHIzggpcTzskdTIlSBBxJIaGqqPjw3OI6F_y8lFJ7MsZbkTciWiux7YhFQj4-dqlGNxo4dyI78ZhgUgG5rtwwXmsEW7vlaY9mDj96vx5Z8D7CMmR_rcAHELFnYin0WNKH5GThbAICpZsfUsTrgfi9h62AXUstX0bIoh-1qpfauJxhe9ZFjFbL7HVEitt4qBoRXHs-KCohV0n9g",
  "https://lh3.googleusercontent.com/aida/ALJJyrCoso3wvBT92uY7FCQBGqNdNNOIn3yndHVghdModEZrqs-Z4y_WCqcOGds12SRRfsMmBZSRfzITuq0t8l4qQW8sjUFGC9WIGf5mvMu4q5gpUC-sL5BvV58a-Cf2k66Hc9ZRhRqXPkzcxQt3lQZ_bfV3UqDxQkC1D9IK2uofYv5UGEKdkraONvJ5ivsmtD_ZARaAkcO6AYjxcUmUA5ddSWFgyxtYy5o26b9s_a5NAAnblTnyMY-fqQ",
  "https://lh3.googleusercontent.com/aida/ALJJyrBlnj8cVvJqX6-Cl7wh5OKEwzlmIP8RzA58CmABYneAgO9EeyckXERpKN7nVzQ6ttOmQe3v2lFv8Ky0WXxugqyoP1U-ZCv4x2PBBfLrC8DW8yBEEKIPVFIWJmQNcVdh4nn_2nxr-_EE1Nw6RV_vkFHo-qhL_j1ZnqSpSjYeFih5rgs3rY3ayNJl45adFjrhLCZ30nTlWtqRLCzbPVt0pOfwpawzqWCavKkt9IQlCHJgdbNMTrCjL9JwyqDMUZpu7OZC",
];

export function BordeauxLaceRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-bordeaux-lace");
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

  // Replay trigger state for reveal overlay
  const [replayKey, setReplayKey] = useState(0);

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

  // Couple names monogram (e.g., A & S)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "A"}&${parts[1][0] || "S"}`;
    }
    return "A&S";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "11 · 13 · 2027";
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
      selectedEventIds: ["wedding-evening"],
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
      { time: "5:00 PM", title: "Welcome", description: "Velvet salon & Franciacorta." },
      { time: "5:45 PM", ceremonyTitle: "Ceremony", title: "Ceremony", description: "Candlelit vows in the loggia." },
      { time: "7:00 PM", title: "Aperitivo", description: "Negronis in the marble gallery." },
      { time: "8:30 PM", title: "Banquet", description: "Taper-lit dinner & midnight jazz." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Autumn 2023 · Florence",
        title: "Midnight in Santo Spirito",
        description: "Two late-night coupes after an opera performance sparked a conversation that lasted until dawn.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "October 2026 · Bellosguardo",
        title: "Lanterns Over the Arno",
        description: "On a quiet stone terrace above the city lights, Sebastian asked Amara for forever.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[1], caption: "Twilight over Florence" },
      { src: DEFAULT_STORY_IMAGES[0], caption: "Candlelit toast in Santo Spirito" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Palazzo Corsini courtyard" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Amara & Sebastian portrait" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Hotel Lungarno",
        tag: "Florence · Arno Riverside",
        description: "Refined riverside suites with private terrace views of Ponte Vecchio and antique art collections.",
        bookingNote: "Use code CORISINI27 for private guest rates.",
      },
      {
        name: "Palazzo Tornabuoni",
        tag: "Florence · 5 Min Walk",
        description: "Restored 15th-century residence in the fashion quarter with frescoed ceilings and courtyard gardens.",
        bookingNote: "Concierge transfers available directly to Palazzo Corsini.",
      },
      {
        name: "Portrait Firenze",
        tag: "Florence · Historic Center",
        description: "Boutique luxury overlooking the Arno river, ideal for extended Florentine stays and family suites.",
        bookingNote: "Private luggage transfer & breakfast included.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we get to Palazzo Corsini?",
        answer: "Private water-taxi and vintage car transfers will depart from Ponte Vecchio starting at 4:15 PM.",
      },
      {
        question: "What is the dress code?",
        answer: "Velvet Black Tie. Floor-length evening gowns and velvet or wool tuxedos in oxblood, champagne, and ivory.",
      },
      {
        question: "Are cobblestone-friendly shoes recommended?",
        answer: "Yes, the Palazzo loggia and historic streets have stone pathways, so block heels or elegant flats are ideal.",
      },
      {
        question: "Is the banquet indoors?",
        answer: "Yes, the ceremony is held in the heated candlelit loggia, followed by dinner in the frescoed grand ballroom.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'bordeaux-lace'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "bordeaux-lace"}
      headline={data.headline || "Amara & Sebastian"}
      eyebrow={data.eyebrow || "YOU ARE CORDIALLY INVITED"}
      displayDate={data.displayDate || "NOVEMBER 13, 2027"}
      displayTime={data.displayTime || "FLORENCE, ITALY"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#3D1719] font-sans-montserrat antialiased text-[#FAF6EE] selection:bg-[#592528] selection:text-[#FAF6EE] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes frameBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.014); }
            }
            @keyframes petalDrift {
              0% { transform: translateY(-10vh) translateX(0px) rotate(0deg); opacity: 0; }
              15% { opacity: 0.55; }
              85% { opacity: 0.4; }
              100% { transform: translateY(105vh) translateX(26px) rotate(190deg); opacity: 0; }
            }
            @keyframes goldSparkle {
              0%, 100% { opacity: 0.3; transform: scale(0.85); }
              50% { opacity: 0.85; transform: scale(1.15); }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            @keyframes sealPulse {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.04); }
            }
            .animate-frame-breathe {
              animation: frameBreathe 10s ease-in-out infinite;
            }
            .animate-petal {
              animation: petalDrift 13s linear infinite;
            }
            .animate-gold-sparkle {
              animation: goldSparkle 4s ease-in-out infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
            .animate-seal-pulse {
              animation: sealPulse 2.8s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Persistent 4-Sided Velvet Oxblood, Scalloped Lace & Relief Floral Frame */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#3D1719]" aria-hidden="true">
          <img
            src={DEFAULT_FRAME_BG}
            alt=""
            className="animate-frame-breathe h-full w-full object-cover object-center opacity-85"
          />
          {/* Subtle antique gold sparkles & drifting petals */}
          <span className="animate-gold-sparkle absolute top-[18%] left-[12%] h-2 w-2 rounded-full bg-[#D4B26E]/80 shadow-sm" />
          <span
            className="animate-gold-sparkle absolute top-[24%] right-[12%] h-2 w-2 rounded-full bg-[#D4B26E]/80 shadow-sm"
            style={{ animationDelay: "1.5s" }}
          />
          <span
            className="animate-gold-sparkle absolute bottom-[20%] left-[14%] h-2 w-2 rounded-full bg-[#D4B26E]/80 shadow-sm"
            style={{ animationDelay: "2.5s" }}
          />
          <span
            className="animate-petal absolute left-[22%] h-3.5 w-2.5 rounded-full bg-[#FAF6EE]/40"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="animate-petal absolute left-[74%] h-3 w-2 rounded-full bg-[#D4B26E]/45"
            style={{ animationDelay: "4s" }}
          />
        </div>

        {/* Floating Top Right Controls (Replay + RSVP) */}
        <div className="fixed top-3 right-3 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#7A474A] bg-[#2D1012]/95 text-[#E8C988] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#E8C988] text-[#2B0E10] px-4 py-1.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#D4B26E]"
          >
            RSVP
          </a>
        </div>

        {/* Continuous Mobile Stationery Flow */}
        <ContentTag
          ref={containerRef}
          className={`relative z-10 mx-auto px-4 pt-20 pb-28 flex flex-col gap-8 ${
            isForcedMobile ? "w-full max-w-[340px]" : "w-full max-w-[340px] sm:max-w-[380px]"
          }`}
        >
          {/* 1. HERO SECTION */}
          <section
            id="hero"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#7A474A] bg-[#3D1719]/90 shadow-xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4B26E]/30" />

            <span className="relative z-10 font-sans-montserrat text-[10px] sm:text-[11px] font-semibold uppercase text-[#DFCFC8] tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <h1 className="relative z-10 font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#E8C988]">
              {data.headline || "Amara & Sebastian"}
            </h1>

            <p className="relative z-10 font-script-vibes text-2xl sm:text-3xl font-normal text-[#DFCFC8]">
              {data.subheadline || "Invite you to celebrate their marriage"}
            </p>

            <span className="relative z-10 font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#E8C988] tabular-nums">
              {formattedDate}
            </span>

            <div className="relative z-10 flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#E8C988]">
                {data.venue?.name || "Palazzo Corsini"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#DFCFC8]">
                {data.venue?.city || "Florence, Italy"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#E8C988] transition-opacity hover:opacity-80"
              aria-label="Scroll for more details"
            >
              <span className="font-sans-montserrat text-[9px] font-semibold uppercase tracking-[0.24em]">
                Scroll For Details
              </span>
              <ChevronDown className="h-4 w-4" />
            </a>
          </section>

          {/* 2. COUNTDOWN SECTION */}
          <section
            id="countdown"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#7A474A] bg-[#3D1719]/90 shadow-lg backdrop-blur-xs"
          >
            <div className="w-16 h-px bg-[#7A474A]" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
              Counting Down
            </span>

            <div className="grid grid-cols-4 w-full border-y border-[#7A474A] py-3 text-center">
              <div className="flex flex-col items-center border-r border-[#7A474A]">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8C988] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#DFCFC8]">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center border-r border-[#7A474A]">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8C988] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#DFCFC8]">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center border-r border-[#7A474A]">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8C988] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#DFCFC8]">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8C988] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#DFCFC8]">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#7A474A] bg-[#3D1719]/90 shadow-lg backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
                Candlelight &amp; Marble
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-52 overflow-hidden rounded-t-full border border-[#7A474A] p-1.5 bg-[#2D1012] shadow-inner">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full aspect-[4/3] object-cover rounded-t-full transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#DFCFC8] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#E8C988]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#DFCFC8] px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#7A474A] bg-[#3D1719]/90 shadow-lg backdrop-blur-xs"
          >
            <div className="w-16 h-px bg-[#7A474A]" />
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#7A474A] bg-[#2D1012] p-1 shadow-sm transition-all hover:scale-[1.02] hover:border-[#D4B26E]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full aspect-[3/4] object-cover rounded transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#2B0E10]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#E8C988]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE EVENING (VERTICAL TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#7A474A] bg-[#3D1719]/90 shadow-lg backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
                The Evening
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#DFCFC8]">
                From twilight vows to midnight strings.
              </p>
            </div>

            <div className="relative w-full flex flex-col gap-6 py-2">
              {/* Center vertical dividing line */}
              <div
                className="pointer-events-none absolute left-1/2 top-0 bottom-0 w-px bg-[#7A474A] -translate-x-1/2"
                aria-hidden="true"
              />

              {timelineEvents.map((ev, idx) => (
                <div key={idx} className="gsap-stagger-item grid grid-cols-12 items-start gap-1 w-full">
                  <div className="col-span-5 text-right pr-2">
                    <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#DFCFC8] tabular-nums">
                      {ev.time}
                    </span>
                  </div>
                  <div className="col-span-2 flex justify-center pt-0.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3D1719] text-[#E8C988] border border-[#7A474A] shadow-xs">
                      <Heart className="h-2.5 w-2.5 fill-current" />
                    </span>
                  </div>
                  <div className="col-span-5 pl-2 flex flex-col gap-0.5 text-left">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#E8C988] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#DFCFC8]">
                      {ev.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. DRESS CODE */}
          <section
            id="dresscode"
            className="gsap-reveal-section relative rounded-xl border border-[#7A474A] bg-[#4B1F21]/90 p-6 text-center flex flex-col items-center gap-3 shadow-lg backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#7A474A]/60" />

            <span className="relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#7A474A] bg-[#2D1012] font-script-vibes text-2xl text-[#E8C988] shadow-inner">
              {monogram}
            </span>
            <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
              Dress Code
            </span>
            <h2 className="relative z-10 font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
              {data.dressCode?.title || "Velvet Black Tie"}
            </h2>
            <p className="relative z-10 font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#DFCFC8] px-2 text-pretty">
              {data.dressCode?.note ||
                "Floor-length evening gowns and velvet or wool tuxedos in oxblood, champagne, and ivory."}
            </p>

            <div className="relative z-10 flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#2D1012] border border-[#7A474A] shadow-xs" title="Velvet Oxblood" />
              <span className="w-6 h-6 rounded-full bg-[#D4B26E] border border-[#7A474A] shadow-xs" title="Antique Gold" />
              <span className="w-6 h-6 rounded-full bg-[#592528] border border-[#7A474A] shadow-xs" title="Deep Wine" />
              <span className="w-6 h-6 rounded-full bg-[#FAF6EE] border border-[#7A474A] shadow-xs" title="Ivory Silk" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#7A474A] bg-[#2D1012]/90 p-6 text-center flex flex-col items-center gap-4 shadow-lg backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#7A474A]/60" />

            <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
              Venue &amp; Travel
            </span>
            <h2 className="relative z-10 font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
              {data.venue?.name || "Palazzo Corsini"}
            </h2>

            <img
              src={DEFAULT_STORY_IMAGES[2]}
              alt={data.venue?.name || "Palazzo Corsini courtyard"}
              className="relative z-10 w-full aspect-video object-cover rounded-lg border border-[#7A474A] shadow-md"
            />

            <p className="relative z-10 font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#DFCFC8] px-2 text-pretty">
              {data.venue?.addressLine1 || "Via del Parione 11, Florence."} Private water-taxi &amp; car transfers from Ponte Vecchio at 4:15 PM.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center justify-center gap-2 rounded-full border border-[#E8C988] bg-[#3D1719] text-[#E8C988] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#E8C988] hover:text-[#2B0E10] hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#7A474A] bg-[#3D1719]/90 p-6 text-center flex flex-col items-center gap-5 shadow-lg backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#7A474A] bg-[#2D1012] p-4 text-left flex flex-col gap-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#E8C988] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#7A474A] bg-[#3D1719] px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#DFCFC8]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#DFCFC8]">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#E8C988] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0" />
                      <span>{hotel.bookingNote}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 9. FAQS SECTION */}
          <section
            id="faq"
            className="gsap-reveal-section relative rounded-xl border border-[#7A474A] bg-[#3D1719]/90 p-6 text-center flex flex-col items-center gap-5 shadow-lg backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#7A474A] bg-[#2D1012] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#E8C988] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#E8C988] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#7A474A]/40 font-sans-montserrat text-xs leading-relaxed text-[#DFCFC8]">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 10. RSVP SECTION */}
          <section
            id="rsvp"
            className="gsap-reveal-section relative rounded-xl border border-[#7A474A] bg-[#2D1012]/95 p-6 flex flex-col gap-4 shadow-xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#7A474A]/60" />

            <div className="relative z-10 text-center flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
                {data.rsvp?.deadlineText || "Reply By October 1"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="relative z-10 flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FAF6EE]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Giulia Conti"
                    className="w-full rounded-lg border border-[#7A474A] bg-[#3D1719] px-3.5 py-2 font-sans-montserrat text-xs text-[#FAF6EE] placeholder:text-[#DFCFC8]/50 focus:border-[#E8C988] focus:outline-hidden focus:ring-1 focus:ring-[#E8C988]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FAF6EE]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="giulia@example.com"
                    className="w-full rounded-lg border border-[#7A474A] bg-[#3D1719] px-3.5 py-2 font-sans-montserrat text-xs text-[#FAF6EE] placeholder:text-[#DFCFC8]/50 focus:border-[#E8C988] focus:outline-hidden focus:ring-1 focus:ring-[#E8C988]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FAF6EE]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#E8C988] bg-[#E8C988] text-[#2B0E10] shadow-sm"
                          : "border-[#7A474A] bg-[#3D1719] text-[#FAF6EE] hover:border-[#E8C988]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#E8C988] bg-[#E8C988] text-[#2B0E10] shadow-sm"
                          : "border-[#7A474A] bg-[#3D1719] text-[#FAF6EE] hover:border-[#E8C988]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FAF6EE]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Allergies or favorite song"
                    className="w-full rounded-lg border border-[#7A474A] bg-[#3D1719] px-3.5 py-2 font-sans-montserrat text-xs text-[#FAF6EE] placeholder:text-[#DFCFC8]/50 focus:border-[#E8C988] focus:outline-hidden focus:ring-1 focus:ring-[#E8C988]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#E8C988] text-[#2B0E10] px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#D4B26E] hover:scale-[1.02] active:scale-98"
                >
                  Confirm RSVP
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 text-center flex flex-col items-center gap-2.5 py-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8C988]/20 text-[#E8C988] border border-[#E8C988]/40 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#E8C988]">
                  Grazie, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#DFCFC8] px-3">
                  {attending === "yes"
                    ? "Your RSVP has been recorded. We cannot wait to celebrate with you in Florence."
                    : "We are sorry you cannot join us in Florence, and will be thinking of you."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#E8C988] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#7A474A] bg-[#3D1719]/90 p-6 text-center flex flex-col items-center gap-3 shadow-lg backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#7A474A]" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFCFC8]">
              Questions &amp; Concierge
            </span>
            <a
              href="mailto:celebrate@amarasebastian2027.com"
              className="font-sans-montserrat text-xs text-[#E8C988] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@amarasebastian2027.com
            </a>
            <a
              href="tel:+390555550192"
              className="font-sans-montserrat text-xs text-[#E8C988] tabular-nums hover:opacity-80"
            >
              +39 055 555 0192
            </a>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8C988] pt-2">
              {data.headline || "Amara & Sebastian"}
            </p>
          </footer>
        </ContentTag>

        {/* Gallery Lightbox Modal */}
        <AnimatePresence>
          {lightboxImg && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxImg(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B0E10]/90 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#7A474A] bg-[#3D1719] p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#E8C988] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#7A474A] text-[#E8C988] hover:bg-[#2D1012]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#7A474A]"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default BordeauxLaceRomance;
