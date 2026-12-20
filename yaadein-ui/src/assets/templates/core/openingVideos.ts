import type { EventCategory } from "./types";

export interface VideoSlotRect {
  /** Top offset as percentage of the 9:16 video container */
  topPct: number;
  /** Width as percentage of the 9:16 video container */
  widthPct: number;
}

export interface VideoCircleSlot {
  /** Center Y position as percentage of the 9:16 video container */
  topPct: number;
  /** Diameter as percentage of the video container width */
  sizePct: number;
  /** Prefer showing uploaded photo or monogram inside the circular wreath */
  mode: "photo-or-monogram" | "monogram";
}

export interface OpeningVideoPreset {
  id: string;
  label: string;
  subtitle: string;
  videoUrl: string;
  posterUrl: string;
  endFrameUrl: string;
  accentColor: string;
  inkColor: string;
  mutedColor: string;
  /** Button fill when resting on the closed poster or opened blank card */
  ctaBg: string;
  ctaText: string;
  /** Optional recommended categories for sorting/badges */
  categories?: EventCategory[];
  /** Circular monogram / photo wreath cutout coordinates on the final blank frame */
  circleSlot?: VideoCircleSlot;
  /** Text block coordinates centered inside the blank card on the final frame */
  textSlot: VideoSlotRect;
  /** Use soft dark scrim behind text on dark/dramatic clips (e.g. crimson curtain) */
  darkBackdrop?: boolean;
  /** Show subtle Arabic/cultural note badge in Studio */
  note?: string;
}

/**
 * Centralized registry of trimmed, compressed, blank-ending opening reveal videos.
 * All clips are 720x1280 H.264 (+faststart, muted) with dynamic React overlays
 * rendered on the frozen final frame.
 */
export const OPENING_VIDEO_PRESETS: OpeningVideoPreset[] = [
  {
    id: "lavender-tulle",
    label: "Lavender Tulle & Floral Wreath",
    subtitle: "Sheer lilac veil unclasps a pearl brooch to a blank cream card",
    videoUrl: "/assets/templates/opening-videos/lavender-tulle.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/lavender-tulle-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/lavender-tulle-end.jpg",
    accentColor: "#8A6D9C",
    inkColor: "#4A3A56",
    mutedColor: "#756682",
    ctaBg: "#6F5480",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "baby-shower", "anniversary"],
    circleSlot: {
      topPct: 26.5,
      sizePct: 28,
      mode: "monogram",
    },
    textSlot: {
      topPct: 43,
      widthPct: 68,
    },
  },
  {
    id: "blush-petals",
    label: "Blush Rose Petals & Pearls",
    subtitle: "Velvet blush petals open to reveal a pearl-trimmed photo frame",
    videoUrl: "/assets/templates/opening-videos/blush-petals.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/blush-petals-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/blush-petals-end.jpg",
    accentColor: "#B77A7C",
    inkColor: "#5E3B3E",
    mutedColor: "#8B696C",
    ctaBg: "#A4646A",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "anniversary", "baby-shower"],
    circleSlot: {
      topPct: 28.5,
      sizePct: 33,
      mode: "photo-or-monogram",
    },
    textSlot: {
      topPct: 45,
      widthPct: 64,
    },
  },
  {
    id: "white-feathers",
    label: "Ivory Feathers & Cameo",
    subtitle: "Soft ivory plumage parts to an embossed wreath card",
    videoUrl: "/assets/templates/opening-videos/white-feathers.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/white-feathers-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/white-feathers-end.jpg",
    accentColor: "#A68755",
    inkColor: "#4E3F2C",
    mutedColor: "#7D6C56",
    ctaBg: "#8E7042",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "anniversary"],
    circleSlot: {
      topPct: 35.5,
      sizePct: 32,
      mode: "photo-or-monogram",
    },
    textSlot: {
      topPct: 50,
      widthPct: 58,
    },
  },
  {
    id: "mother-of-pearl",
    label: "Mother-of-Pearl Golden Glow",
    subtitle: "Iridescent pearl shell opens to a warm luminous frame",
    videoUrl: "/assets/templates/opening-videos/mother-of-pearl.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/mother-of-pearl-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/mother-of-pearl-end.jpg",
    accentColor: "#B38A42",
    inkColor: "#543B16",
    mutedColor: "#84673A",
    ctaBg: "#9C732C",
    ctaText: "#FFFDF7",
    categories: ["wedding", "engagement", "anniversary", "birthday", "other"],
    textSlot: {
      topPct: 34,
      widthPct: 56,
    },
  },
  {
    id: "gold-arch-nikah",
    label: "Royal Gold Arch (Nikah)",
    subtitle: "Golden embossed envelope reveals a glowing ornate archway",
    videoUrl: "/assets/templates/opening-videos/gold-arch-nikah.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/gold-arch-nikah-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/gold-arch-nikah-end.jpg",
    accentColor: "#B67E1E",
    inkColor: "#543611",
    mutedColor: "#876233",
    ctaBg: "#A46F15",
    ctaText: "#FFFDF7",
    categories: ["wedding", "engagement"],
    textSlot: {
      topPct: 33,
      widthPct: 60,
    },
    note: "Includes Arabic header دعوة زفاف (Wedding Invitation)",
  },
  {
    id: "crimson-curtain",
    label: "Crimson Glitter Curtain",
    subtitle: "Shimmering ruby curtains part to reveal a romantic spotlight",
    videoUrl: "/assets/templates/opening-videos/crimson-curtain.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/crimson-curtain-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/crimson-curtain-end.jpg",
    accentColor: "#E8C784",
    inkColor: "#FFF9F0",
    mutedColor: "rgba(255, 245, 232, 0.85)",
    ctaBg: "#C99A46",
    ctaText: "#1C0C0E",
    categories: ["wedding", "anniversary", "engagement"],
    textSlot: {
      topPct: 16,
      widthPct: 80,
    },
    darkBackdrop: true,
    note: "Full-bleed curtain reveal with generic couple silhouette",
  },
  {
    id: "indian-palace-fireworks",
    label: "Royal Palace Doors & Fireworks",
    subtitle: "Carved golden doors open to a candlelit mandap & fireworks",
    videoUrl: "/assets/templates/opening-videos/indian-palace-fireworks.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/indian-palace-fireworks-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/indian-palace-fireworks-end.jpg",
    accentColor: "#F2C97D",
    inkColor: "#FFFDF7",
    mutedColor: "rgba(255, 248, 232, 0.88)",
    ctaBg: "#C9963B",
    ctaText: "#1E120A",
    categories: ["wedding", "engagement", "anniversary"],
    textSlot: {
      topPct: 16,
      widthPct: 82,
    },
    darkBackdrop: true,
    note: "Indian Palace & Fireworks",
  },
  {
    id: "arabian-sunset-veil",
    label: "White Silk Veil & Sunset Terrace",
    subtitle: "Sheer silk drapes part to a twilight sea terrace at dusk",
    videoUrl: "/assets/templates/opening-videos/arabian-sunset-veil.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/arabian-sunset-veil-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/arabian-sunset-veil-end.jpg",
    accentColor: "#F1D49B",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(255, 250, 240, 0.88)",
    ctaBg: "#B88C4A",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "anniversary"],
    textSlot: {
      topPct: 15,
      widthPct: 82,
    },
    darkBackdrop: true,
    note: "Nikah & Destination Sunset",
  },
  {
    id: "bordeaux-lace",
    label: "Bordeaux Lace & Ballroom Dance",
    subtitle: "Lace wax-seal envelope opens to a crimson velvet stage",
    videoUrl: "/assets/templates/opening-videos/bordeaux-lace.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/bordeaux-lace-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/bordeaux-lace-end.jpg",
    accentColor: "#E8C384",
    inkColor: "#FFF9F2",
    mutedColor: "rgba(255, 244, 232, 0.86)",
    ctaBg: "#8B1F2E",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "anniversary"],
    textSlot: {
      topPct: 16,
      widthPct: 80,
    },
    darkBackdrop: true,
  },
  {
    id: "starlight-butterfly",
    label: "Starlight Butterfly Spotlight",
    subtitle: "Glowing butterfly glides across a starry ballroom spotlight",
    videoUrl: "/assets/templates/opening-videos/starlight-butterfly.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/starlight-butterfly-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/starlight-butterfly-end.jpg",
    accentColor: "#E6D3A3",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(255, 255, 255, 0.82)",
    ctaBg: "#D4B97B",
    ctaText: "#16120E",
    categories: ["wedding", "engagement", "anniversary"],
    textSlot: {
      topPct: 16,
      widthPct: 82,
    },
    darkBackdrop: true,
  },
  {
    id: "fairytale-lavender-waltz",
    label: "Fairytale Lavender Waltz",
    subtitle: "Crystal brooch veil opens to an enchanted candlelit waltz",
    videoUrl: "/assets/templates/opening-videos/fairytale-lavender-waltz.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/fairytale-lavender-waltz-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/fairytale-lavender-waltz-end.jpg",
    accentColor: "#E5CEF8",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(248, 240, 255, 0.88)",
    ctaBg: "#845FB3",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "birthday"],
    textSlot: {
      topPct: 14,
      widthPct: 82,
    },
    darkBackdrop: true,
    note: "Animated Fairytale",
  },
  {
    id: "velvet-cloud-reveal",
    label: "Gloved Tear & Cloud Spotlight",
    subtitle: "Satin gloves part burgundy paper into dramatic spotlight clouds",
    videoUrl: "/assets/templates/opening-videos/velvet-cloud-reveal.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/velvet-cloud-reveal-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/velvet-cloud-reveal-end.jpg",
    accentColor: "#E8D4AC",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(255, 250, 242, 0.84)",
    ctaBg: "#7D1E2E",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "anniversary"],
    textSlot: {
      topPct: 18,
      widthPct: 80,
    },
    darkBackdrop: true,
  },
  {
    id: "crimson-key-door",
    label: "Vintage Key & Velvet Hallway",
    subtitle: "Ribbon-tied skeleton key unlocks a dramatic crimson palace hall",
    videoUrl: "/assets/templates/opening-videos/crimson-key-door.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/crimson-key-door-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/crimson-key-door-end.jpg",
    accentColor: "#F0C886",
    inkColor: "#FFF9F0",
    mutedColor: "rgba(255, 244, 230, 0.85)",
    ctaBg: "#8C1D24",
    ctaText: "#FFFFFF",
    categories: ["wedding", "corporate", "birthday", "anniversary", "other"],
    textSlot: {
      topPct: 18,
      widthPct: 80,
    },
    darkBackdrop: true,
  },
  {
    id: "burning-heart-gala",
    label: "Burning Heart & Crimson Gala",
    subtitle: "Match lights a velvet heart card revealing a candlelit banquet",
    videoUrl: "/assets/templates/opening-videos/burning-heart-gala.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/burning-heart-gala-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/burning-heart-gala-end.jpg",
    accentColor: "#F3CE8C",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(255, 246, 234, 0.86)",
    ctaBg: "#9C1C28",
    ctaText: "#FFFFFF",
    categories: ["wedding", "engagement", "anniversary", "other"],
    textSlot: {
      topPct: 18,
      widthPct: 80,
    },
    darkBackdrop: true,
  },
  {
    id: "gold-tray-love",
    label: "Gold Tray & Grand Chandelier",
    subtitle: "Velvet envelope opens to a gilded chandelier palace aisle",
    videoUrl: "/assets/templates/opening-videos/gold-tray-love.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/gold-tray-love-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/gold-tray-love-end.jpg",
    accentColor: "#F2CF88",
    inkColor: "#FFFDF7",
    mutedColor: "rgba(255, 248, 230, 0.88)",
    ctaBg: "#B6842A",
    ctaText: "#1A1108",
    categories: ["wedding", "engagement", "anniversary"],
    textSlot: {
      topPct: 16,
      widthPct: 82,
    },
    darkBackdrop: true,
    note: "Includes 'LOVE Wedding Invitation' card",
  },
  {
    id: "birthday-lace-envelope",
    label: "Burgundy Birthday Lace Card",
    subtitle: "Velvet envelope reveals a floral lace birthday banquet scene",
    videoUrl: "/assets/templates/opening-videos/birthday-lace-envelope.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/birthday-lace-envelope-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/birthday-lace-envelope-end.jpg",
    accentColor: "#E8C588",
    inkColor: "#FFFDF9",
    mutedColor: "rgba(255, 248, 238, 0.88)",
    ctaBg: "#6E1D27",
    ctaText: "#FFFFFF",
    categories: ["birthday", "other"],
    textSlot: {
      topPct: 16,
      widthPct: 82,
    },
    darkBackdrop: true,
    note: "Birthday Celebration",
  },
  {
    id: "blue-velvet-birthday",
    label: "Ice Blue Velvet Box (Birthday)",
    subtitle: "Blue glitter & tassel ring box open to a grand cake ballroom",
    videoUrl: "/assets/templates/opening-videos/blue-velvet-birthday.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/blue-velvet-birthday-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/blue-velvet-birthday-end.jpg",
    accentColor: "#CFE4F7",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(235, 246, 255, 0.88)",
    ctaBg: "#4B7CA8",
    ctaText: "#FFFFFF",
    categories: ["birthday", "baby-shower", "other"],
    textSlot: {
      topPct: 16,
      widthPct: 82,
    },
    darkBackdrop: true,
    note: "Birthday Party",
  },
  {
    id: "princess-ballgown",
    label: "Blush Princess Ballgown",
    subtitle: "Illustrated blush arch & princess twirling in a sparkling gown",
    videoUrl: "/assets/templates/opening-videos/princess-ballgown.mp4",
    posterUrl: "/assets/templates/opening-videos/posters/princess-ballgown-poster.jpg",
    endFrameUrl: "/assets/templates/opening-videos/posters/princess-ballgown-end.jpg",
    accentColor: "#F6D5D8",
    inkColor: "#FFFFFF",
    mutedColor: "rgba(255, 244, 246, 0.90)",
    ctaBg: "#B66E7C",
    ctaText: "#FFFFFF",
    categories: ["birthday", "baby-shower"],
    textSlot: {
      topPct: 12,
      widthPct: 84,
    },
    darkBackdrop: true,
    note: "Kids & Sweet 16 Birthday",
  },
];

export const DEFAULT_OPENING_VIDEO_ID = "blush-petals";

export function getOpeningVideoById(id?: string): OpeningVideoPreset {
  if (id) {
    const found = OPENING_VIDEO_PRESETS.find((item) => item.id === id);
    if (found) return found;
  }
  return OPENING_VIDEO_PRESETS[0];
}
