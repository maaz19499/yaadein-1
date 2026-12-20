"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import {
  CinematicStoryComposer,
  type CinematicStorySpec,
} from "../../engine/CinematicStoryComposer";

const spec: CinematicStorySpec = {
  id: "wedding-azure-sea-vows",
  accentColor: "#3D6C94",
  inkColor: "#211E24",
  mutedColor: "#546578",
  deskColor: "#F8F5F2",
  // Drop optional 5-6s MP4 loops into /public/assets/templates/videos/ and uncomment:
  // revealVideoUrl: "/assets/templates/videos/falling-lemon.mp4",
  // heroVideoUrl: "/assets/templates/videos/azure-sea-vows-theme.mp4",
  // backgroundVideoUrl: "/assets/templates/videos/blue-watercolor-wash.mp4",
  heroImageUrl:
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1080&q=80",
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
          title: "Limoncello Welcome",
          description:
            "Spritz, warm focaccia, and the lights of Positano sparkling below the terrace.",
        },
        {
          time: "21:30",
          title: "Seaside Aperitivo & Jazz",
          description: "Live acoustic trio under the lemon pergola overlooking the sea.",
        },
      ],
    },
    {
      day: "Saturday",
      events: [
        {
          time: "16:30",
          title: "The Ceremony",
          description:
            "Exchange of vows inside the glass conservatory surrounded by hydrangeas & sea breeze.",
        },
        {
          time: "19:00",
          title: "Cliffside Feast & Dancing",
          description:
            "Long-table Mediterranean dinner, candlelit toasts, and dancing under the stars.",
        },
      ],
    },
    {
      day: "Sunday",
      events: [
        {
          time: "11:00",
          title: "Farewell Brunch by the Sea",
          description: "Espresso, fresh pastries, and one last dip along the Amalfi coast.",
        },
      ],
    },
  ],
  womenAttire:
    "Flowing midi or maxi dresses in sea-blue, ivory, lemon, or sage linen. Block heels or wedges recommended for coastal steps.",
  menAttire:
    "Breathable linen suits, soft-blue or sand blazers, crisp open-collar shirts, and loafers.",
  hotels: [
    {
      name: "Hotel Belvedere Limoni",
      tag: "Positano · 5 Min Walk",
      description:
        "Cliffside boutique rooms with sun-drenched balconies and lemon-grove breakfast terraces.",
      imageUrl:
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
      bookingNote: "Use block code AZURE27 for 15% off sea-view suites.",
    },
    {
      name: "Casa Maiolica",
      tag: "Positano · 10 Min",
      description:
        "Hand-painted tiled suites tucked above the harbor steps with serene infinity pool views.",
      imageUrl:
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
      bookingNote: "Direct shuttle runs to Villa Azzurra before the ceremony.",
    },
    {
      name: "Villa del Tramonto",
      tag: "Ravello · 35 Min",
      description:
        "Quiet hilltop estate overlooking the Amalfi shoreline — ideal for families and longer stays.",
      imageUrl:
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
      bookingNote: "Private transfers from Naples Airport available via concierge.",
    },
  ],
  faqs: [
    {
      question: "How do I get to Positano?",
      answer: "Fly into Naples (NAP); private car transfers and scenic ferries run throughout the day.",
    },
    {
      question: "Are there many steps?",
      answer: "Positano is built along cliffs, so comfortable wedges, flats, or loafers are ideal.",
    },
    {
      question: "Can we stay a few extra days?",
      answer: "Yes! Our hotel block rates extend 3 days before and after the wedding weekend.",
    },
  ],
  giftNote:
    "Your presence by the sea is the greatest gift we could ask for. If you wish to honor us with a token, our honeymoon fund is below.",
  directGiftDetails: "Direct Transfer / UPI: azurevows@example · Ref: Victoria & Leo",
  chapterLabels: {
    countdownEyebrow: "COUNTING THE WAVES",
    countdownScript: "Ci Vediamo Presto",
    countdownQuote: "Every tide brings us one day closer to Amalfi.",
    whereScript: "On the Cliffs",
    venueBlurb:
      "A sunlit glass conservatory perched above turquoise waters, framed by olive groves, pale blue hydrangeas, and Amalfi lemon trees.",
    galleryScript: "Sun-Kissed",
    galleryQuote: "Moments we treasure",
    scheduleScript: "What we have planned for you",
    dressScript: "Riviera Chic",
    dressSubtitle: "Mediterranean Summer",
    stayScript: "Sea-View Stays",
    giftScript: "A Token of Love",
    faqScript: "Helpful Details",
    closingScript: "A Presto",
    closingNote: "With love and salty kisses, we can't wait to see you by the sea.",
  },
};

export function AzureSeaVowsCinematic(props: TemplateProps) {
  return <CinematicStoryComposer {...props} spec={spec} />;
}

export default AzureSeaVowsCinematic;
