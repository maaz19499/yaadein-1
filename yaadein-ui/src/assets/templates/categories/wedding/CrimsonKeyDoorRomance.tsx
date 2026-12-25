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

// High-res imagery matching the Paris Palais Garnier crimson salon & gilded key aesthetic
const DEFAULT_FRAME_BG =
  "/assets/templates/opening-videos/posters/crimson-key-door-end.jpg";

const DEFAULT_ARCH_ETCHING =
  "https://lh3.googleusercontent.com/aida/ALJJyrBAXL_PpYiCJxUJ4aKkSR_R-F0_OVQg-GgmFUOsvP-JmPubZfwLwWGdDHYBzR6crWltaQQ09GApPXt4pTvI4a0J_Ob-NkQzKvkSWzEHwsrtuPOZ7bq13IxO-y79L-dVxlKMwIrqWw--TrpFvQ1QnZZ22ywI9M0l_WaMDpMlNXNWSnRjvZpunb4f0jbaHmfFYrFtvW90CsI0wYFZLGrQmPcZ-kUlU3IpdKj2zkwTBWFA2_7orzBPGceDQgD6";

const DEFAULT_STORY_IMAGES = [
  "https://lh3.googleusercontent.com/aida/ALJJyrBf-bk2HUxx0dJczRoX5GZsH5juAVgeuwX106h4WwAr6B8r9fRJi_f8DkDYIDReETyX2zaHcsxTVe7xG4PH5bhdeDfHja14ryUCm63WcZuPaD_GHIOco8h7nAtBJl2yDrNPsfvICfLeI-HT53DsvAqzIYpg9PUYV2dz13v6TNYqG0-VIiOnwlfzQxv265fG0BD4_uZFWpJ-J_rD9HJyPytU3FA4a0wW2fBMAuUcoOHFMxVdOAvcXQ",
  "https://lh3.googleusercontent.com/aida/ALJJyrDGbq0Gt29P031n8TmkC85X-0cPPX95ju6-n-TS8ABnclT7bgAXRixOQjoRrEE7EbsPl6V5Bha9Uz9Zx4rU0RBfstL9XYjtr8CCg-t4Z4IpPg9OLk7HdclX760EtwgotuKo9hxLSkz68cA0Qe0L9buTAJ75Hv2kLDhWbinRZU2dwu_3-jOAbvoiMAxhdpgnsEZRA2-vCLZqS9SIJnjvlmIAdyvKfMYZJxcw3UhkxxRmdUsoC9SKQw",
  "https://lh3.googleusercontent.com/aida/ALJJyrAuj_D5lY5Akt-GffVWx20E-KCplyQKuQoIrr759JjSPgoeDV4jBZc8U939DmNiUZckUQ6wapcvbCQKvYkiIabkJ6edEepOqLp7Ol_1Ndbb_lUv94JvSUzSIT15-5QmOE62fDJ_E7Q10u88OXD7vG-dQSdRxXZ3eWyh98laqNPwzp1NwyFn2JaFYtVNt7evlt0NulqICXda5BXGbDVp-2Uk2A7DKQl-vi-UCASFcmgNDnjpz_I",
  "https://lh3.googleusercontent.com/aida/ALJJyrBBpxrWOkHx4siLOWClerSdwebAM7zjHsroiSdmEdhKf2dIH0IbeJ78txgywcoxubw2vZPwFHOL6elw7N88QxjJyumrPkAT9oZVczCmDG0bC9k3LwzTuZR74Vcie9D2OpUfX2u8LugVtWmnKO2xh5mNT2BTQt_cecVnwwtaR3kTA-TnzWv8dzFfkwFe3mZG1DlaSzKIw-YzSZroI-G7TJfUr0AJM-TRVmz5w4U_SFM2pJoskI58M-SbWhBByMhFeg",
];

export function CrimsonKeyDoorRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-crimson-key-door");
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

  // Couple names monogram (e.g., E & D)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "E"}&${parts[1][0] || "D"}`;
    }
    return "E&D";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "10 · 30 · 2027";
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
      { time: "6:00 PM", title: "Welcome", description: "Vintage champagne in the red salon." },
      { time: "6:45 PM", title: "Ceremony", description: "Candlelit vows beneath the chandelier." },
      { time: "8:00 PM", title: "Aperitivo", description: "Cello duet & Parisian hors d'oeuvres." },
      { time: "9:30 PM", title: "Banquet", description: "Taper-lit supper & midnight jazz." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Autumn 2023 · Saint-Germain",
        title: "Midnight at Le Caveau",
        description:
          "Two late-night coupes beneath brass sconces sparked a conversation that outlasted the final jazz encore.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "October 2026 · Place Vendôme",
        title: "Above the Rooftops",
        description:
          "As the city lights flickered on across Paris, Damien asked Elena to share every autumn ahead.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[1], caption: "Twilight above Paris rooftops" },
      { src: DEFAULT_STORY_IMAGES[0], caption: "Champagne beneath brass sconces" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Palais Garnier candlelit banquet" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Inside the Grand Foyer" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Hôtel de Crillon",
        tag: "Paris · Place de la Concorde",
        description:
          "18th-century palace hotel with grand salons, antique tapestries, and views overlooking the Place de la Concorde.",
        bookingNote: "Use code GARNIER27 for private guest suites.",
      },
      {
        name: "InterContinental Le Grand",
        tag: "Paris · Place de l'Opéra",
        description:
          "Historic grand residence steps from Palais Garnier featuring Haussmannian balconies and classic Parisian hospitality.",
        bookingNote: "Direct walking access & car concierge included.",
      },
      {
        name: "The Peninsula Paris",
        tag: "Paris · Avenue Kléber",
        description:
          "Restored Parisian palace blending heritage architecture with modern luxury, spa amenities, and rooftop dining.",
        bookingNote: "Private chauffeur transfers to Palais Garnier available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we arrive at Palais Garnier?",
        answer:
          "Private car arrivals and chauffeurs will drop guests at the Rotonde de l'Empereur entrance starting at 5:30 PM.",
      },
      {
        question: "What is the dress code?",
        answer:
          "Noir & Crimson. Evening gowns and velvet tuxedos in obsidian black, ruby crimson, gilded brass, and candlelight ivory.",
      },
      {
        question: "Is there a coat check and cloakroom?",
        answer:
          "Yes, attended cloakroom service and luggage storage are provided at the Grand Foyer entrance upon arrival.",
      },
      {
        question: "Will the soirée take place indoors?",
        answer:
          "Yes, the ceremony is held in the candlelit salon, followed by cocktails in the Grand Foyer and banquet in the gilded gallery.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'crimson-key-door'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "crimson-key-door"}
      headline={data.headline || "Elena & Damien"}
      eyebrow={data.eyebrow || "YOU ARE CORDIALLY INVITED"}
      displayDate={data.displayDate || "OCTOBER 30, 2027"}
      displayTime={data.displayTime || "PARIS, FRANCE"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#151111] font-sans-montserrat antialiased text-[#FBF5EE] selection:bg-[#6E1016] selection:text-[#FBF5EE] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes salonBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.018); }
            }
            @keyframes candleFlicker {
              0%, 100% { opacity: 0.35; transform: scale(0.9); }
              50% { opacity: 0.9; transform: scale(1.25); }
            }
            @keyframes emberDrift {
              0% { transform: translateY(15px) translateX(0px); opacity: 0; }
              25% { opacity: 0.65; }
              75% { opacity: 0.5; }
              100% { transform: translateY(-90px) translateX(18px); opacity: 0; }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            .animate-salon-breathe {
              animation: salonBreathe 16s ease-in-out infinite;
            }
            .animate-candle-flicker {
              animation: candleFlicker 3.6s ease-in-out infinite;
            }
            .animate-ember-drift {
              animation: emberDrift 9s linear infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Persistent 4-Sided Crimson Key & Velvet Salon Frame */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#151111]" aria-hidden="true">
          <img
            src={DEFAULT_FRAME_BG}
            alt=""
            className="animate-salon-breathe h-full w-full object-cover object-center opacity-80"
          />
          {/* Subtle luminous candlelight flickers */}
          <span className="animate-candle-flicker absolute top-[18%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#E8B968]" />
          <span
            className="animate-candle-flicker absolute top-[24%] right-[12%] h-1.5 w-1.5 rounded-full bg-[#E8B968]"
            style={{ animationDelay: "1.5s" }}
          />
          <span
            className="animate-candle-flicker absolute bottom-[22%] left-[14%] h-1.5 w-1.5 rounded-full bg-[#E8B968]"
            style={{ animationDelay: "2.3s" }}
          />

          {/* Drifting amber embers */}
          <span
            className="animate-ember-drift absolute bottom-12 left-[18%] h-1.5 w-1.5 rounded-full bg-[#E8B968]/70"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="animate-ember-drift absolute bottom-16 right-[22%] h-1 w-1 rounded-full bg-[#E8B968]/70"
            style={{ animationDelay: "3.5s" }}
          />
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#4A3637] bg-[#211919]/95 text-[#E8B968] shadow-md backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#E8B968] text-[#1B1213] px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#D4A352]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#4A3637] bg-[#0E0B0B]/90 shadow-2xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#E8B968]/30" />

            <span className="relative z-10 font-sans-montserrat text-[10px] sm:text-[11px] font-semibold uppercase text-[#D6C6BC] tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <div className="relative z-10 flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#E8B968]">
                {data.headline || "Elena & Damien"}
              </h1>
            </div>

            <p className="relative z-10 font-script-vibes text-2xl sm:text-3xl font-normal text-[#D6C6BC]">
              {data.subheadline || "Invite you to a midnight soirée"}
            </p>

            <span className="relative z-10 font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#E8B968] tabular-nums">
              {formattedDate}
            </span>

            {/* Architectural Etching of Palais Garnier */}
            <div className="relative z-10 w-full max-w-[220px] rounded-lg overflow-hidden border border-[#4A3637] bg-[#151111] shadow-md">
              <img
                src={DEFAULT_ARCH_ETCHING}
                alt={data.venue?.name || "Palais Garnier Salon in Paris"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#E8B968]">
                {data.venue?.name || "Palais Garnier Salon"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#D6C6BC]">
                {data.venue?.city || "Paris, France"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#D6C6BC] transition-colors hover:text-[#E8B968]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#4A3637] bg-[#211919]/90 shadow-xl backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#4A3637] py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8B968] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#D6C6BC]">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8B968] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#D6C6BC]">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8B968] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#D6C6BC]">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#E8B968] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#D6C6BC]">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#4A3637] bg-[#0E0B0B]/90 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
                Velvet &amp; Candlelight
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#4A3637] shadow-inner bg-[#151111]">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#D6C6BC] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#E8B968]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#D6C6BC] px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#4A3637] bg-[#211919]/90 shadow-xl backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#4A3637] bg-[#151111] aspect-square shadow-sm transition-all hover:scale-[1.02] hover:border-[#E8B968]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#151111]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#E8B968]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE EVENING (VERTICAL TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#4A3637] bg-[#6E1016]/85 shadow-2xl backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
                The Evening
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#FBF5EE]">
                From velvet cocktails to midnight strings.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#E8B968] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#E8B968] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#FBF5EE] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#D6C6BC]">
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
            className="gsap-reveal-section relative rounded-xl border border-[#4A3637] bg-[#211919]/90 p-6 text-center flex flex-col items-center gap-3 shadow-xl backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#6E1016] border border-[#E8B968] flex items-center justify-center font-script-vibes text-2xl text-[#E8B968] shadow-inner">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
              {data.dressCode?.title || "Noir & Crimson"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#D6C6BC] px-2 text-pretty">
              {data.dressCode?.note ||
                "Evening gowns and velvet tuxedos in obsidian black, ruby crimson, gilded brass, and candlelight ivory."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#151111] border border-[#4A3637] shadow-xs" title="Obsidian Black" />
              <span className="w-6 h-6 rounded-full bg-[#6E1016] border border-[#4A3637] shadow-xs" title="Ruby Crimson" />
              <span className="w-6 h-6 rounded-full bg-[#E8B968] border border-[#4A3637] shadow-xs" title="Gilded Brass" />
              <span className="w-6 h-6 rounded-full bg-[#F7EFE6] border border-[#4A3637] shadow-xs" title="Candlelight Ivory" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#4A3637] bg-[#0E0B0B]/90 p-6 text-center flex flex-col items-center gap-4 shadow-xl backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
              {data.venue?.name || "Palais Garnier Salon"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#4A3637] shadow-md">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Palais Garnier candlelit salon"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#D6C6BC] px-2 text-pretty">
              {data.venue?.addressLine1 || "Place de l'Opéra, 75009 Paris."} Private car arrivals at the Rotonde de l'Empereur from 5:30 PM.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E8B968] text-[#E8B968] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#E8B968] hover:text-[#1B1213] hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#4A3637] bg-[#211919]/90 p-6 text-center flex flex-col items-center gap-5 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#4A3637] bg-[#151111] p-4 text-left flex flex-col gap-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#E8B968] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#4A3637] bg-[#211919] px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#D6C6BC]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#D6C6BC]">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#E8B968] font-semibold">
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
            className="gsap-reveal-section relative rounded-xl border border-[#4A3637] bg-[#211919]/90 p-6 text-center flex flex-col items-center gap-5 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#4A3637] bg-[#151111] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#E8B968] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#E8B968] transition-transform duration-300 ${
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
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#4A3637]/60 font-sans-montserrat text-xs leading-relaxed text-[#D6C6BC]">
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
            className="gsap-reveal-section relative rounded-xl border border-[#4A3637] bg-[#0E0B0B]/95 p-6 flex flex-col gap-4 shadow-2xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#4A3637]/60" />

            <div className="relative z-10 text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
                {data.rsvp?.deadlineText || "Reply By September 20"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="relative z-10 flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FBF5EE]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Camille Moreau"
                    className="w-full rounded-lg border border-[#4A3637] bg-[#151111] px-3.5 py-2 font-sans-montserrat text-xs text-[#FBF5EE] placeholder:text-[#D6C6BC]/50 focus:border-[#E8B968] focus:outline-hidden focus:ring-1 focus:ring-[#E8B968]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FBF5EE]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="camille@moreau-paris.fr"
                    className="w-full rounded-lg border border-[#4A3637] bg-[#151111] px-3.5 py-2 font-sans-montserrat text-xs text-[#FBF5EE] placeholder:text-[#D6C6BC]/50 focus:border-[#E8B968] focus:outline-hidden focus:ring-1 focus:ring-[#E8B968]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FBF5EE]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#E8B968] bg-[#E8B968] text-[#1B1213] shadow-sm"
                          : "border-[#4A3637] bg-[#151111] text-[#FBF5EE] hover:border-[#E8B968]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#E8B968] bg-[#E8B968] text-[#1B1213] shadow-sm"
                          : "border-[#4A3637] bg-[#151111] text-[#FBF5EE] hover:border-[#E8B968]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FBF5EE]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Allergies or favorite song"
                    className="w-full rounded-lg border border-[#4A3637] bg-[#151111] px-3.5 py-2 font-sans-montserrat text-xs text-[#FBF5EE] placeholder:text-[#D6C6BC]/50 focus:border-[#E8B968] focus:outline-hidden focus:ring-1 focus:ring-[#E8B968]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#E8B968] text-[#1B1213] px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#D4A352] hover:scale-[1.02] active:scale-98"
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
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8B968]/20 text-[#E8B968] border border-[#E8B968]/40 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#E8B968]">
                  Merci, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#D6C6BC] px-3">
                  {attending === "yes"
                    ? "Your response for Palais Garnier Salon has been recorded. We cannot wait to celebrate with you in Paris."
                    : "We are sorry you cannot join us in Paris, and will be thinking of you."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#E8B968] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#4A3637] bg-[#0E0B0B]/90 p-6 text-center flex flex-col items-center gap-3 shadow-xl backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#4A3637]" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D6C6BC]">
              Questions &amp; Concierge
            </span>
            <a
              href="mailto:celebrate@elenadamien2027.com"
              className="font-sans-montserrat text-xs text-[#E8B968] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@elenadamien2027.com
            </a>
            <p className="font-sans-montserrat text-xs text-[#E8B968] tabular-nums hover:opacity-80">
              +33 1 40 01 17 89
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#E8B968] pt-2">
              {data.headline || "Elena & Damien"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0B0B]/90 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#4A3637] bg-[#151111] p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#E8B968] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#4A3637] text-[#E8B968] hover:bg-[#211919]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#4A3637]"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default CrimsonKeyDoorRomance;
