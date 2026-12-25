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

// Local high-res imagery matching the Salzburg Schloss Leopoldskron swan & feather aesthetic
const DEFAULT_FRAME_BG = "/assets/templates/opening-videos/white-feathers-bg.webp";

const DEFAULT_ARCH_ETCHING =
  "https://lh3.googleusercontent.com/aida/ALJJyrA1QSgyWauP_QP7_SRiaE8VgMKdS2vrrIZywMu0_tIgqxUwHYfvP5GnKjhDqqJq6U5GQKjYV6LpWPfIcqz6BGOl5o-UWrJmT8dgzTTtZO9GsZIw4n4GXo5KF_VNR24W3mlgPydglRwwLkkLjRdWYGqYfm85PDNHfAwTyJts2xyQ1xIEwcuTVHA4-000ZSfqYs28ExM6bH0ejGLtfJSWwckMpcBXgpbqnRFnNWvApDgngVbu0GnEMaX5k-J0XQ";

const DEFAULT_STORY_IMAGES = [
  "https://lh3.googleusercontent.com/aida/ALJJyrD7c2BE2B_IeMw6xeWFW1YYZ8zCYlyqDYd-FPZzFAUABHbK8mjfB1FACZfwb3gzcjPaKgiOslaxzll7p8E2LJOYuYfZyM6vfcBT-jj3N1IEsDqfuCeATj8QB5irot20mvy8187iv3S01uyUnFjE8IypkKTpldDfzOecNAmC4y9vjIRuMk-nEFpgiRqkLlLnEjJVYivaQImTH2NhOHtyonKgn_AAN0hYa6bLCU9_JlAd57q55qFtFw",
  "https://lh3.googleusercontent.com/aida/ALJJyrCcyOzHZSzqLPuegWKTTCObvsHswBCFIxtbAcuJclftphIiG-emp4cy0-pnbE_k8rt1GHKdAozFGGpzz28mU9P3eM9gz5LlHN8uQyvjUPO2jloLU2e1eAyjWSJgwiHqibSCBlDBzigxdsIZaUfQHwhwgA8NnQoavAZYXmJPotnuFI6Y3kU3WDYG8uCVpc2rPosWTHzIZEjBEgiMgJCcty6PSUjJlO4OF6BZh3ZFlaDzdACNLYawHw",
  "https://lh3.googleusercontent.com/aida/ALJJyrCYT335cJFlLLQYk_Rndg6i8TdNrvBZRWFR1-tj-fPNJU-rUR_96M2sBqGIdNJ3oMbkGfG9jOVSYiX-jlTTBxGej-uxLbscAri7TAZqcWBQ4vrIfQV2ggXWhue-dGF4nGnq6RsQcWPkCvRVo02g_uAZyo1QZ8GzAT-iJh_O29zWtm4z5KraAX7-Du0QM0jnZZ5zxwhfjSU6pvhvlxM1JBevCb-S5yOoJIEFV5QPAbUJ0Mta02s",
  "https://lh3.googleusercontent.com/aida/ALJJyrByWlir2sddLyO2y8ZhE6G848gIIacd7SLCaX_7j8oQ60TGMDmRrKFq7acAPd0KgEdEibt0KMVFk8tbIzvnwTnQ4CWd_bs576HwD_4fFqwg_sS3RZ91szuZX1RljP54G88waXqdspxdpEjiwEzT6OBVBObUIKiN-DsiSFxgNJ1t8RSXLdXyGx1RQ-eHVY6eA09LYqMxs87IecOwSok6bbRdU77LN4FFjiQhLmUGCME8GU7FiUhEFQlWLciuRY2DZA",
];

export function WhiteFeathersRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-white-feathers");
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

  // Couple names monogram (e.g., C & O)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "C"}&${parts[1][0] || "O"}`;
    }
    return "C&O";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "12 · 18 · 2027";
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
      { time: "4:00 PM", title: "Welcome", description: "Spiced champagne in the library." },
      { time: "4:45 PM", title: "Ceremony", description: "Vows in the candlelit chapel." },
      { time: "6:00 PM", title: "Aperitivo", description: "Chamber strings & alpine canapés." },
      { time: "7:30 PM", title: "Banquet", description: "Dinner & waltz in the Marble Hall." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Winter 2023 · Vienna",
        title: "Snowfall on the Bridge",
        description:
          "After a chamber concert in Vienna, the first snowfall of December turned a quiet walk into an unforgettable evening.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "December 2026 · Salzburg",
        title: "By the Frozen Lake",
        description:
          "Beneath snow-dusted alpine peaks at dusk, Oliver asked Claire to begin their next chapter where winter shines brightest.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[1], caption: "Lakeside twilight in Salzburg" },
      { src: DEFAULT_STORY_IMAGES[0], caption: "First snowfall in Vienna" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Schloss Leopoldskron Marble Hall" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Inside the baroque palace gallery" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Schloss Leopoldskron",
        tag: "Salzburg · Onsite",
        description:
          "Historic 18th-century palace suites with views of the alpine lake, private park, and snow-capped Untersberg.",
        bookingNote: "Use code SWAN27 for private reserved palace suites.",
      },
      {
        name: "Hotel Goldener Hirsch",
        tag: "Salzburg · Old Town",
        description:
          "Renowned luxury heritage hotel on the Getreidegasse featuring traditional Austrian craftsmanship and cozy hearths.",
        bookingNote: "Carriage transfer service to the palace included.",
      },
      {
        name: "Hotel Sacher Salzburg",
        tag: "Salzburg · Salzach River",
        description:
          "Grand riverside hotel overlooking the historic fortress with timeless elegance, spa amenities, and winter terrace.",
        bookingNote: "Private airport transfers from Salzburg (SZG) available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we get to Schloss Leopoldskron?",
        answer:
          "Private horse-drawn carriages and luxury vans will depart from Salzburg Old Town starting at 3:30 PM.",
      },
      {
        question: "What is the dress code?",
        answer:
          "Winter Black Tie. Floor-length evening gowns and tailored tuxedos in midnight navy, champagne pewter, dove mist, and swan white.",
      },
      {
        question: "Will the events take place outdoors?",
        answer:
          "The carriage arrival and courtyard welcome happen outdoors, followed by heated indoor vows in the chapel and banquet in the Marble Hall.",
      },
      {
        question: "Is there a coat check and luggage storage?",
        answer:
          "Yes, full attended cloakroom and concierge services are available at the palace entrance upon arrival.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'white-feathers'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "white-feathers"}
      headline={data.headline || "Claire & Oliver"}
      eyebrow={data.eyebrow || "YOU ARE CORDIALLY INVITED"}
      displayDate={data.displayDate || "DECEMBER 18, 2027"}
      displayTime={data.displayTime || "SALZBURG, AUSTRIA"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#FAF9F6] font-sans-montserrat antialiased text-[#1E242E] selection:bg-[#E6ECF3] selection:text-[#243247] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes featherBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.018); }
            }
            @keyframes pearlShimmer {
              0%, 100% { opacity: 0.25; transform: scale(0.85); }
              50% { opacity: 0.8; transform: scale(1.2); }
            }
            @keyframes featherDrift {
              0% { transform: translateY(-8vh) translateX(0px) rotate(-12deg); opacity: 0; }
              15% { opacity: 0.55; }
              85% { opacity: 0.45; }
              100% { transform: translateY(105vh) translateX(28px) rotate(165deg); opacity: 0; }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            .animate-feather-breathe {
              animation: featherBreathe 16s ease-in-out infinite;
            }
            .animate-pearl-shimmer {
              animation: pearlShimmer 4.5s ease-in-out infinite;
            }
            .animate-feather-drift {
              animation: featherDrift 19s linear infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Persistent 4-Sided Swan Feather Frame */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#FAF9F6]" aria-hidden="true">
          <img
            src={DEFAULT_FRAME_BG}
            alt=""
            className="animate-feather-breathe h-full w-full object-cover object-center opacity-85"
          />
          {/* Subtle luminous pearl sparkles */}
          <span className="animate-pearl-shimmer absolute top-[14%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#8C7A65]" />
          <span
            className="animate-pearl-shimmer absolute top-[22%] right-[11%] h-1 w-1 rounded-full bg-[#8C7A65]"
            style={{ animationDelay: "1.4s" }}
          />
          <span
            className="animate-pearl-shimmer absolute bottom-[18%] left-[14%] h-1.5 w-1.5 rounded-full bg-[#8C7A65]"
            style={{ animationDelay: "2.3s" }}
          />
          <span
            className="animate-pearl-shimmer absolute bottom-[12%] right-[13%] h-1 w-1 rounded-full bg-[#8C7A65]"
            style={{ animationDelay: "0.8s" }}
          />

          {/* Drifting swan down feathers */}
          <svg
            className="animate-feather-drift absolute top-0 left-[18%] h-4 w-4 text-[#E6ECF3]/70"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ animationDelay: "0s" }}
          >
            <path d="M19 3C13 4 8 9 6 15c-1 3-1 5-2 6 2-1 4-1 7-2 6-2 10-7 8-16z" />
          </svg>
          <svg
            className="animate-feather-drift absolute top-0 right-[22%] h-3.5 w-3.5 text-[#F3EFE8]/75"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ animationDelay: "6.5s" }}
          >
            <path d="M19 3C13 4 8 9 6 15c-1 3-1 5-2 6 2-1 4-1 7-2 6-2 10-7 8-16z" />
          </svg>
          <svg
            className="animate-feather-drift absolute top-0 left-[65%] h-3 w-3 text-[#8C7A65]/35"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ animationDelay: "12s" }}
          >
            <path d="M19 3C13 4 8 9 6 15c-1 3-1 5-2 6 2-1 4-1 7-2 6-2 10-7 8-16z" />
          </svg>
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD9D2] bg-white text-[#243247] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#243247] text-white px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#1A2433]"
          >
            RSVP
          </a>
        </div>

        {/* Continuous Mobile Stationery Flow */}
        <ContentTag
          ref={containerRef}
          className={`relative z-10 mx-auto px-4 pt-16 pb-28 flex flex-col gap-8 ${
            isForcedMobile ? "w-full max-w-[340px]" : "w-full max-w-[340px] sm:max-w-[380px]"
          }`}
        >
          {/* 1. HERO SECTION */}
          <section
            id="hero"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#DCD9D2]/75 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] sm:text-[11px] font-semibold uppercase text-[#545E6E] tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <div className="flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#243247]">
                {data.headline || "Claire & Oliver"}
              </h1>
            </div>

            <p className="font-script-vibes text-2xl sm:text-3xl font-normal text-[#545E6E]">
              {data.subheadline || "Invite you to celebrate their marriage"}
            </p>

            <span className="font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#243247] tabular-nums">
              {formattedDate}
            </span>

            {/* Etching of Schloss Leopoldskron */}
            <div className="w-full max-w-[220px] rounded-lg overflow-hidden border border-[#DCD9D2]/70 bg-[#FAF9F6] shadow-xs">
              <img
                src={DEFAULT_ARCH_ETCHING}
                alt={data.venue?.name || "Schloss Leopoldskron in Salzburg"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#243247]">
                {data.venue?.name || "Schloss Leopoldskron"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#545E6E]">
                {data.venue?.city || "Salzburg, Austria"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#545E6E] transition-colors hover:text-[#243247]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#DCD9D2] bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#DCD9D2] py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#243247] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#545E6E]">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#243247] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#545E6E]">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#243247] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#545E6E]">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#243247] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#545E6E]">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#DCD9D2] bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
                Snowlight &amp; Strings
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#DCD9D2] shadow-xs">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#545E6E] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#243247]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#545E6E] px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#DCD9D2] bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#DCD9D2] aspect-square shadow-xs transition-all hover:scale-[1.02] hover:border-[#8C7A65]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#243247]/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE EVENING (TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#DCD9D2] bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
                The Evening
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#545E6E]">
                Candlelight, strings, and winter waltzes.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#243247] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#8C7A65] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#243247] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#545E6E]">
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
            className="gsap-reveal-section relative rounded-xl border border-[#DCD9D2] bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#F4F2ED] border border-[#8C7A65] flex items-center justify-center font-script-vibes text-2xl text-[#243247] shadow-xs">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
              {data.dressCode?.title || "Winter Black Tie"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#545E6E] px-2 text-pretty">
              {data.dressCode?.note ||
                "Floor-length evening gowns and tuxedos in midnight navy, champagne pewter, dove mist, and swan white."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#243247] border border-[#DCD9D2] shadow-xs" title="Midnight Navy" />
              <span className="w-6 h-6 rounded-full bg-[#9E8C76] border border-[#DCD9D2] shadow-xs" title="Champagne Pewter" />
              <span className="w-6 h-6 rounded-full bg-[#E6ECF3] border border-[#DCD9D2] shadow-xs" title="Dove Mist" />
              <span className="w-6 h-6 rounded-full bg-white border border-[#DCD9D2] shadow-xs" title="Swan White" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#DCD9D2] bg-white/95 p-6 text-center flex flex-col items-center gap-4 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
              {data.venue?.name || "Schloss Leopoldskron"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#DCD9D2] shadow-xs">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Schloss Leopoldskron Marble Hall"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#545E6E] px-2 text-pretty">
              {data.venue?.addressLine1 || "Leopoldskronstraße 56, Salzburg."} Private carriages depart Old Town at 3:30 PM.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#243247] text-[#243247] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-xs transition-all hover:bg-[#243247] hover:text-white hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#DCD9D2] bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#DCD9D2] bg-[#FAF9F6] p-4 text-left flex flex-col gap-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#243247] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#DCD9D2] bg-white px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#545E6E]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#545E6E]">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#243247] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0 text-[#8C7A65]" />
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
            className="gsap-reveal-section relative rounded-xl border border-[#DCD9D2] bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#DCD9D2] bg-[#FAF9F6] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#243247] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#243247] transition-transform duration-300 ${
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
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#DCD9D2]/60 font-sans-montserrat text-xs leading-relaxed text-[#545E6E]">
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
            className="gsap-reveal-section relative rounded-xl border border-[#DCD9D2] bg-white/95 p-6 flex flex-col gap-4 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
                {data.rsvp?.deadlineText || "Reply By November 1"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#1E242E]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Lukas Weber"
                    className="w-full rounded-lg border border-[#DCD9D2] bg-[#FAF9F6] px-3.5 py-2 font-sans-montserrat text-xs text-[#1E242E] placeholder:text-[#545E6E]/50 focus:border-[#243247] focus:outline-hidden focus:ring-1 focus:ring-[#243247]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#1E242E]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="lukas@weber-architektur.at"
                    className="w-full rounded-lg border border-[#DCD9D2] bg-[#FAF9F6] px-3.5 py-2 font-sans-montserrat text-xs text-[#1E242E] placeholder:text-[#545E6E]/50 focus:border-[#243247] focus:outline-hidden focus:ring-1 focus:ring-[#243247]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#1E242E]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#243247] bg-[#243247] text-white shadow-sm"
                          : "border-[#DCD9D2] bg-[#FAF9F6] text-[#545E6E] hover:border-[#243247]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#243247] bg-[#243247] text-white shadow-sm"
                          : "border-[#DCD9D2] bg-[#FAF9F6] text-[#545E6E] hover:border-[#243247]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#1E242E]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Allergies or favorite waltz"
                    className="w-full rounded-lg border border-[#DCD9D2] bg-[#FAF9F6] px-3.5 py-2 font-sans-montserrat text-xs text-[#1E242E] placeholder:text-[#545E6E]/50 focus:border-[#243247] focus:outline-hidden focus:ring-1 focus:ring-[#243247]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#243247] text-white px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#1A2433] hover:scale-[1.02] active:scale-98"
                >
                  Confirm RSVP
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center flex flex-col items-center gap-2.5 py-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E6ECF3] text-[#243247] border border-[#243247]/20 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#243247]">
                  Thank You, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#545E6E] px-3">
                  {attending === "yes"
                    ? "Your response for Schloss Leopoldskron has been recorded. We look forward to celebrating with you."
                    : "We are sorry you cannot join us in Salzburg, and will be thinking of you."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#243247] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#DCD9D2] bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#545E6E]">
              Questions &amp; Concierge
            </span>
            <a
              href="mailto:celebrate@claireoliver2027.com"
              className="font-sans-montserrat text-xs text-[#243247] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@claireoliver2027.com
            </a>
            <p className="font-sans-montserrat text-xs text-[#545E6E] tabular-nums">
              +43 662 824 100
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#243247] pt-2">
              {data.headline || "Claire & Oliver"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E242E]/80 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#DCD9D2] bg-white p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#243247] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F2ED] text-[#243247] hover:bg-[#ECE9E2]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#DCD9D2]"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default WhiteFeathersRomance;
