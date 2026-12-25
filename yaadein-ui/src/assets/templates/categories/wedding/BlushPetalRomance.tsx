"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  MapPin,
  CheckCircle2,
  X,
} from "lucide-react";
import { gsap } from "gsap";

import type { TemplateProps } from "../../core/types";
import { buildMapsLink } from "../../engine/LuxurySections";
import { RevealOverlay } from "../../engine/RevealOverlay";
import { resolveStory } from "../../core/story";


const DEFAULT_FRAME_BG = "/assets/templates/opening-videos/blush-petal-bg.webp";

// Architectural etching illustration of Villa Cimbrone in Ravello
const VILLA_CIMBRONE_SKETCH =
  "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=700&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
];

export function BlushPetalRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-blush-petals");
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

  // Couple names monogram (e.g., C & J)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "C"}&${parts[1][0] || "J"}`;
    }
    return "C&J";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "08 · 28 · 2027";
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
      { time: "5:00 PM", title: "Welcome", description: "Bellini bar in the rose cloister." },
      { time: "5:45 PM", title: "Ceremony", description: "Vows on the Terrace of Infinity." },
      { time: "7:00 PM", title: "Aperitivo", description: "String quartet & coastal bites." },
      { time: "8:30 PM", title: "Banquet", description: "Candlelit dinner under the pergola & dancing." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Spring 2024 · Rome",
        title: "Espresso on Via Margutta",
        description: "A sudden spring rainstorm brought us under the same awning, where two espressos turned into an afternoon walk across the city.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "August 2026 · Ravello",
        title: "The Terrace of Infinity",
        description: "High above the Tyrrhenian Sea at sunset, Julian asked Clara to return with everyone they love.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[1], caption: "Sunset over the Ravello cliffs" },
      { src: DEFAULT_STORY_IMAGES[0], caption: "Morning coffee & blush peonies" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Villa Cimbrone candlelit terrace" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Walking through the cypress gardens" },
    ];
  }, []);

  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "blush-petals"}
      headline={data.headline}
      eyebrow={data.eyebrow || "YOU ARE CORDIALLY INVITED"}
      displayDate={data.displayDate}
      displayTime={data.displayTime}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#FDF7F5] font-sans-montserrat antialiased text-[#3E2225] selection:bg-[#6B363E] selection:text-white overflow-x-hidden">
        {/* Keyframe animations for ambient breathing petals and champagne sparkles */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes petalBreathe {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.018); }
          }
          @keyframes champagneGlow {
            0%, 100% { opacity: 0.28; transform: scale(0.85); }
            50% { opacity: 0.82; transform: scale(1.2); }
          }
          @keyframes petalDrift {
            0% { transform: translateY(-8vh) translateX(0px) rotate(0deg); opacity: 0; }
            15% { opacity: 0.55; }
            85% { opacity: 0.45; }
            100% { transform: translateY(105vh) translateX(26px) rotate(210deg); opacity: 0; }
          }
          .animate-petal-breathe { animation: petalBreathe 16s ease-in-out infinite; }
          .animate-champagne-glow { animation: champagneGlow 4.5s ease-in-out infinite; }
          .animate-petal-drift { animation: petalDrift 18s linear infinite; }
        ` }} />

        {/* Persistent 4-Sided Blush Peony Petal Frame Background */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-multiply animate-petal-breathe"
            style={{
              backgroundImage: `url(${DEFAULT_FRAME_BG})`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FDF7F5]/80 via-transparent to-[#FDF7F5]/90" />

          {/* Luminous champagne sparkles */}
          <span className="absolute top-[14%] left-[12%] w-1.5 h-1.5 rounded-full bg-[#C89D66] animate-champagne-glow" />
          <span className="absolute top-[22%] right-[11%] w-1 h-1 rounded-full bg-[#C89D66] animate-champagne-glow" style={{ animationDelay: "1.4s" }} />
          <span className="absolute bottom-[18%] left-[14%] w-1.5 h-1.5 rounded-full bg-[#C89D66] animate-champagne-glow" style={{ animationDelay: "2.3s" }} />
          <span className="absolute bottom-[12%] right-[13%] w-1 h-1 rounded-full bg-[#C89D66] animate-champagne-glow" style={{ animationDelay: "0.8s" }} />

          {/* Drifting blush peony petals */}
          <svg className="absolute top-0 left-[18%] w-3.5 h-3.5 text-[#F2D8D5] animate-petal-drift" viewBox="0 0 24 24" fill="currentColor" style={{ animationDelay: "0s" }}>
            <path d="M12 2C9 6 6 10 8 15c2 4 6 5 8 2 3-4 1-10-4-15z" />
          </svg>
          <svg className="absolute top-0 right-[22%] w-3 h-3 text-[#F2D8D5] animate-petal-drift" viewBox="0 0 24 24" fill="currentColor" style={{ animationDelay: "6s" }}>
            <path d="M12 2C9 6 6 10 8 15c2 4 6 5 8 2 3-4 1-10-4-15z" />
          </svg>
          <svg className="absolute top-0 left-[65%] w-2.5 h-2.5 text-[#C89D66]/40 animate-petal-drift" viewBox="0 0 24 24" fill="currentColor" style={{ animationDelay: "11s" }}>
            <path d="M12 2C9 6 6 10 8 15c2 4 6 5 8 2 3-4 1-10-4-15z" />
          </svg>
        </div>

        {/* Floating Top-Right Controls */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <a
            href="#rsvp"
            className="px-4 py-1.5 rounded-full bg-[#6B363E] text-white font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            RSVP
          </a>
        </div>

        {/* Main Single-Page Stationery Flow */}
        <ContentTag
          ref={containerRef as any}
          className={`relative z-10 mx-auto px-4 pt-16 pb-24 flex flex-col items-center gap-8 ${
            isForcedMobile ? "w-full max-w-[340px]" : "w-full max-w-[340px] sm:max-w-[360px]"
          }`}
        >
          {/* 1. HERO SECTION */}
          <section
            id="hero"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2]/70 px-6 py-8 shadow-sm flex flex-col items-center text-center gap-4"
          >
            <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </p>

            <div className="flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl text-[#6B363E] leading-tight">
                {data.headline ? (
                  (() => {
                    const parts = data.headline.split(/&|and|\+/i);
                    if (parts.length >= 2) {
                      return (
                        <>
                          {parts[0].trim()}
                          <br />
                          <span className="font-script-vibes text-3xl sm:text-4xl text-[#735254]">&amp;</span>
                          <br />
                          {parts[1].trim()}
                        </>
                      );
                    }
                    return data.headline;
                  })()
                ) : (
                  <>
                    Clara
                    <br />
                    <span className="font-script-vibes text-3xl sm:text-4xl text-[#735254]">&amp;</span>
                    <br />
                    Julian
                  </>
                )}
              </h1>
            </div>

            <p className="font-serif-cormorant italic text-lg text-[#735254]">
              {data.subheadline || "Invite you to celebrate their marriage"}
            </p>

            <p className="font-serif-cormorant text-xl font-semibold uppercase text-[#6B363E] tabular-nums tracking-widest py-1 border-y border-[#E2C8C2]/70 px-6">
              {formattedDate}
            </p>

            <div className="w-full max-w-[200px] rounded-md overflow-hidden border border-[#E2C8C2]/60 bg-[#FDF7F5] shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={VILLA_CIMBRONE_SKETCH}
                alt={data.venue.name}
                className="w-full h-32 object-cover mix-blend-multiply opacity-90"
              />
            </div>

            <div className="flex flex-col items-center gap-1">
              <p className="font-serif-cormorant text-2xl font-semibold text-[#6B363E]">{data.venue.name}</p>
              <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-widest">
                {data.venue.city || "Ravello, Italy"}
              </p>
            </div>

            <a
              href="#countdown"
              className="pt-2 flex flex-col items-center gap-1 text-[#735254] hover:text-[#6B363E] transition-colors"
            >
              <span className="font-sans-montserrat text-[9.5px] font-semibold uppercase tracking-widest">
                Scroll For Details
              </span>
              <ChevronDown className="h-4 w-4 animate-bounce" />
            </a>
          </section>

          {/* 2. COUNTDOWN SECTION */}
          <section
            id="countdown"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-3"
          >
            <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
              Counting Down
            </p>
            <div className="w-full grid grid-cols-4 divide-x divide-[#E2C8C2] border-y border-[#E2C8C2] py-2.5">
              <div className="flex flex-col items-center px-1">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#6B363E] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#735254]">Days</span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#6B363E] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#735254]">Hrs</span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#6B363E] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#735254]">Min</span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-serif-cormorant text-2xl font-semibold text-[#6B363E] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase font-semibold text-[#735254]">Sec</span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-6"
          >
            <div className="flex flex-col items-center gap-1">
              <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
                Sunlit Cliffs &amp; Peonies
              </p>
              <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#6B363E]">Our Story</h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2">
                <div className="w-full max-w-[230px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#E2C8C2] shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={moment.imageUrl} alt={moment.title} className="w-full h-full object-cover" />
                </div>
                <p className="font-sans-montserrat text-[9.5px] font-semibold uppercase text-[#735254] tracking-widest mt-1">
                  {moment.tag}
                </p>
                <h3 className="font-serif-cormorant text-2xl font-medium text-[#6B363E]">{moment.title}</h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#735254] max-w-[260px]">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-4"
          >
            <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#6B363E]">Gallery</h2>
            <div className="w-full grid grid-cols-2 gap-2.5">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="rounded-md overflow-hidden border border-[#E2C8C2] aspect-square transition-transform hover:scale-103 active:scale-97 cursor-pointer"
                  aria-label={`View ${item.caption}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.src} alt={item.caption} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <p className="font-sans-montserrat text-[9.5px] uppercase tracking-widest text-[#735254] opacity-75">
              Tap any photo to expand
            </p>
          </section>

          {/* 5. THE EVENING / EVENTS SECTION */}
          <section
            id="events"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-4"
          >
            <div className="flex flex-col items-center gap-1">
              <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#6B363E]">The Evening</h2>
              <p className="font-serif-cormorant italic text-sm text-[#735254]">From garden vows to starlit dancing.</p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div key={idx} className="gsap-stagger-item grid grid-cols-[72px_20px_1fr] items-start gap-2">
                  <span className="font-serif-cormorant text-base font-semibold text-[#6B363E] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FDF7F5] border border-[#E2C8C2] text-[#C89D66]">
                    <Heart className="w-2.5 h-2.5 fill-current" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-sans-montserrat text-xs font-bold uppercase tracking-wider text-[#6B363E]">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-tight text-[#735254]">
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
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-2 shadow-sm"
          >
            <div className="rounded-md border border-[#E2C8C2]/80 p-5 text-center flex flex-col items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#F8ECE8] border border-[#C89D66] flex items-center justify-center shadow-2xs">
                <span className="font-script-vibes text-2xl font-normal text-[#6B363E]">{monogram}</span>
              </div>
              <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
                Dress Code
              </p>
              <h2 className="font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#6B363E]">
                {data.dressCode?.title || "Summer Formal"}
              </h2>
              <p className="font-sans-montserrat text-xs text-[#735254] leading-relaxed max-w-[260px]">
                {data.dressCode?.note ||
                  "Silk gowns and lightweight tailored suits in rosewood, champagne, blush petal, and ivory."}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                {(data.dressCode?.swatches || ["#6B363E", "#C89D66", "#F2D8D5", "#FFFFFF"]).map((hex, i) => (
                  <span
                    key={i}
                    className="w-6 h-6 rounded-full border border-[#E2C8C2] shadow-xs"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 7. VENUE & TRAVEL SECTION */}
          <section
            id="venue"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-3.5"
          >
            <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
              Venue &amp; Travel
            </p>
            <h2 className="font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#6B363E]">
              {data.venue.name}
            </h2>
            <div className="w-full rounded-md overflow-hidden border border-[#E2C8C2]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={DEFAULT_STORY_IMAGES[2]} alt={data.venue.name} className="w-full h-40 object-cover" />
            </div>
            <p className="font-sans-montserrat text-xs leading-relaxed text-[#735254]">
              {data.venue.addressLine1}
              {data.venue.addressLine2 ? `, ${data.venue.addressLine2}` : ""}
              {data.venue.city ? ` · ${data.venue.city}` : ""}. Private car transfers from Piazza Duomo begin at 4:30 PM.
            </p>
            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#6B363E] text-[#6B363E] font-sans-montserrat text-xs font-semibold uppercase tracking-wider hover:bg-[#6B363E] hover:text-white transition-all shadow-xs"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS SECTION */}
          {story.hotels?.length > 0 && (
            <section
              id="accommodations"
              className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-3.5"
            >
              <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
                Where to Rest
              </p>
              <h2 className="font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#6B363E]">
                Accommodations
              </h2>

              <div className="w-full space-y-3 text-left">
                {story.hotels.map((hotel, idx) => (
                  <div
                    key={idx}
                    className="gsap-stagger-item rounded-lg border border-[#E2C8C2]/70 bg-[#FDF7F5] p-3 text-xs flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-cormorant text-lg font-semibold text-[#6B363E]">{hotel.name}</span>
                      <span className="text-[9.5px] uppercase font-bold text-[#735254] tracking-wider">{hotel.tag}</span>
                    </div>
                    <p className="font-sans-montserrat text-[11px] text-[#735254] leading-relaxed">{hotel.description}</p>
                    {hotel.bookingNote && (
                      <span className="text-[10px] font-medium text-[#6B363E] pt-0.5">
                        {hotel.bookingNote}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 9. FAQS SECTION */}
          {story.faqs?.length > 0 && (
            <section
              id="faqs"
              className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-3"
            >
              <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
                Good To Know
              </p>
              <h2 className="font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#6B363E]">
                Questions &amp; Answers
              </h2>

              <div className="w-full space-y-2 text-left">
                {story.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="overflow-hidden rounded-lg border border-[#E2C8C2]/70 bg-[#FDF7F5]">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#6B363E]"
                      >
                        <span className="font-sans-montserrat text-xs">{faq.question}</span>
                        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      {isOpen && (
                        <p className="border-t border-[#E2C8C2]/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#735254] font-sans-montserrat">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 10. RSVP SECTION */}
          <section
            id="rsvp"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 shadow-sm flex flex-col gap-4"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
                {data.rsvp.deadlineText || "Reply By July 15"}
              </p>
              <h2 className="font-serif-cormorant text-3xl sm:text-4xl font-semibold text-[#6B363E]">R.S.V.P.</h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#3E2225]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Elena Rossi"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    className="w-full rounded-md border border-[#E2C8C2] bg-[#FDF7F5] px-3 py-2 text-xs text-[#3E2225] placeholder:text-[#735254]/60 focus:border-[#6B363E] focus:outline-hidden font-sans-montserrat"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#3E2225]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="elena@rossi-studio.it"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    className="w-full rounded-md border border-[#E2C8C2] bg-[#FDF7F5] px-3 py-2 text-xs text-[#3E2225] placeholder:text-[#735254]/60 focus:border-[#6B363E] focus:outline-hidden font-sans-montserrat"
                  />
                </label>

                <fieldset className="flex flex-col gap-1">
                  <legend className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#3E2225] mb-1">
                    Attendance
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border py-2 text-xs font-semibold uppercase transition-all font-sans-montserrat ${
                        attending === "yes"
                          ? "border-[#6B363E] bg-[#6B363E] text-white"
                          : "border-[#E2C8C2] bg-[#FDF7F5] text-[#3E2225]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border py-2 text-xs font-semibold uppercase transition-all font-sans-montserrat ${
                        attending === "no"
                          ? "border-[#6B363E] bg-[#6B363E] text-white"
                          : "border-[#E2C8C2] bg-[#FDF7F5] text-[#3E2225]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </fieldset>

                <label className="flex flex-col gap-1">
                  <span className="font-sans-montserrat text-[10.5px] font-semibold uppercase text-[#3E2225]">
                    Dietary Or Song Note
                  </span>
                  <input
                    type="text"
                    placeholder="Allergies or favorite song"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    className="w-full rounded-md border border-[#E2C8C2] bg-[#FDF7F5] px-3 py-2 text-xs text-[#3E2225] placeholder:text-[#735254]/60 focus:border-[#6B363E] focus:outline-hidden font-sans-montserrat"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 w-full py-2.5 rounded-full bg-[#6B363E] text-white font-sans-montserrat text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity shadow-xs"
                >
                  Confirm Response
                </button>
              </form>
            ) : (
              <div className="py-4 text-center flex flex-col items-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-[#6B363E]" />
                <h3 className="font-serif-cormorant text-2xl font-semibold text-[#6B363E]">
                  Thank You, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs text-[#735254] leading-relaxed max-w-[240px]">
                  {attending === "yes"
                    ? "Your response for Villa Cimbrone has been recorded. We cannot wait to celebrate with you."
                    : "We are sorry you cannot join us in Ravello, and will be thinking of you."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="font-sans-montserrat text-[11px] font-semibold uppercase text-[#6B363E] underline underline-offset-4 mt-2"
                >
                  Edit Response
                </button>
              </div>
            )}
          </section>

          {/* 11. CONTACT & FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section w-full rounded-lg bg-white border border-[#E2C8C2] p-5 text-center shadow-sm flex flex-col items-center gap-2"
          >
            <p className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#735254] tracking-[0.24em]">
              Questions &amp; Concierge
            </p>
            <a
              href="mailto:celebrate@clarajulian2027.com"
              className="font-sans-montserrat text-xs text-[#6B363E] underline break-all"
            >
              celebrate@clarajulian2027.com
            </a>
            <p className="font-sans-montserrat text-xs text-[#735254] tabular-nums">+39 089 857 459</p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#6B363E] pt-1">
              {data.headline || "Clara & Julian"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-sm rounded-xl border border-[#E2C8C2] bg-white p-4 flex flex-col gap-2 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-serif-cormorant text-base font-semibold text-[#6B363E]">{lightboxImg.caption}</p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    aria-label="Close photo preview"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E2C8C2] text-[#6B363E] hover:bg-[#FDF7F5] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default BlushPetalRomance;
