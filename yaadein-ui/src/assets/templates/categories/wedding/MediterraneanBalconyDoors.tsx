"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import {
  CinematicStoryComposer,
  type CinematicStorySpec,
} from "../../engine/CinematicStoryComposer";

const spec: CinematicStorySpec = {
  id: "wedding-mediterranean-balcony",
  accentColor: "#1B5EA8",
  inkColor: "#1D2430",
  mutedColor: "#516278",
  deskColor: "#F8F5F2",
  revealVariant: "balcony-doors",
  heroKenBurns: true,
  doorColor: "#1352A2",
  // Optional: drop your own licensed/AI-generated 5-6s MP4 clips into /public/assets/templates/videos/
  // revealVideoUrl: "/assets/templates/videos/balcony-open.mp4",
  // heroVideoUrl: "/assets/templates/videos/balcony-breeze.mp4",
  // backgroundVideoUrl: "/assets/templates/videos/blue-watercolor-wash.mp4",
  heroImageUrl: "/assets/templates/illustrations/mediterranean-balcony-scene.jpg",
  backgroundImageUrl: "/assets/templates/illustrations/azure-watercolor-bg.jpg",
  venueImageUrl: "/assets/templates/illustrations/azure-venue-villa.jpg",
  dressCodeImageUrl:
    "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80",
  galleryImages: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80",
  ],
  scheduleDays: [
    {
      day: "Friday",
      events: [
        {
          time: "19:30",
          title: "Balcony Aperitivo",
          description:
            "Chilled limoncello spritz, handmade focaccia, and sunset views over the cobalt sea.",
        },
        {
          time: "21:30",
          title: "Acoustic Terrace Session",
          description: "Guitar melodies beneath billowing linen curtains and lemon branches.",
        },
      ],
    },
    {
      day: "Saturday",
      events: [
        {
          time: "16:30",
          title: "Vows Over the Horizon",
          description:
            "Exchange of vows beside the open balcony doors framed by white hydrangeas & lemons.",
        },
        {
          time: "19:00",
          title: "Candlelit Coastal Dinner",
          description: "Amalfi tasting menu, champagne toasts, and dancing under the stars.",
        },
      ],
    },
    {
      day: "Sunday",
      events: [
        {
          time: "11:00",
          title: "Morning Sea-Breeze Brunch",
          description: "Fresh espresso, croissants, and heartfelt goodbyes overlooking the water.",
        },
      ],
    },
  ],
  womenAttire:
    "Airy midi or maxi dresses in cobalt, sky-blue, ivory, lemon yellow, or soft sage. Wedges or block heels recommended.",
  menAttire:
    "Crisp linen suits or blazers in navy, sand, or stone with open-collar shirts and loafers.",
  hotels: [
    {
      name: "Hotel Belvedere Limoni",
      tag: "Positano · 5 Min Walk",
      description:
        "Cliffside boutique rooms with sun-drenched balconies and lemon-grove breakfast terraces.",
      imageUrl:
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
      bookingNote: "Use code BALCONY27 for preferred sea-view rates.",
    },
    {
      name: "Casa Maiolica",
      tag: "Positano · 10 Min",
      description:
        "Hand-painted tiled suites tucked above the harbor steps with serene infinity pool views.",
      imageUrl:
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
      bookingNote: "Shuttle service runs to the villa before the ceremony.",
    },
    {
      name: "Villa del Tramonto",
      tag: "Ravello · 35 Min",
      description:
        "Quiet hilltop estate overlooking the Amalfi shoreline — ideal for families and longer stays.",
      imageUrl:
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
      bookingNote: "Private airport transfers available via concierge.",
    },
  ],
  faqs: [
    {
      question: "How do I get to the coastal villa?",
      answer: "Fly into Naples (NAP); private car transfers and scenic ferries run daily.",
    },
    {
      question: "What footwear should I bring?",
      answer: "Coastal terraces include stone steps — wedges, flats, or soft loafers work best.",
    },
    {
      question: "Is there a hotel block?",
      answer: "Yes! Rates are valid 3 nights before and after the wedding weekend.",
    },
  ],
  giftNote:
    "Your presence beside the sea means everything to us. If you'd like to leave a gesture, our honeymoon fund is below.",
  directGiftDetails: "Direct Transfer / UPI: balconydoors@example · Ref: Elena & Marco",
  chapterLabels: {
    countdownEyebrow: "COUNTING THE TIDES",
    countdownScript: "Ci Vediamo Presto",
    countdownQuote: "When the doors open, forever begins by the sea.",
    whereScript: "Above the Sea",
    venueBlurb:
      "Cobalt-blue French doors opening onto a windswept terrace overlooking turquoise Mediterranean waters, framed by lemon trees & white hydrangeas.",
    galleryScript: "Sunlit Moments",
    galleryQuote: "Chapters we treasure",
    scheduleScript: "Our coastal weekend",
    dressScript: "Cobalt & Linen",
    dressSubtitle: "Mediterranean Summer",
    stayScript: "Sea-View Stays",
    giftScript: "A Token of Love",
    faqScript: "Helpful Details",
    closingScript: "A Presto",
    closingNote: "We cannot wait to open these doors and celebrate with you.",
  },
};

export function MediterraneanBalconyDoors(props: TemplateProps) {
  return <CinematicStoryComposer {...props} spec={spec} />;
}

export default MediterraneanBalconyDoors;
