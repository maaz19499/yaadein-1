import type { ComponentType } from "react";

export type EventCategory =
  "wedding"  | "birthday"

  export type LanguageCode = "en" | "kn" | "ta" | "te" | "ml";
export type RevealStyle =
  | "wax-seal"
  | "curtain"
  | "sliding-doors"
  | "ribbon"
  | "spotlight"
  | "video"
  | "none";

export interface ItineraryItem {
  id: string;
  title: string;
  date: string;
  time: string;
  lunarOrSubNote?: string;
  venueName: string;
  address: string;
  mealOrDressNote?: string;
  mapQuery?: string;
}

export interface RegistryLink {
  label: string;
  url: string;
}

export interface StoryEvent {
  time: string;
  title: string;
  description: string;
}

export interface StoryDay {
  day: string;
  events: StoryEvent[];
}

export interface StoryHotel {
  name: string;
  tag: string;
  description: string;
  bookingNote?: string;
}

export interface StoryFaq {
  question: string;
  answer: string;
}

export interface StoryChapters {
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
}

/** Long-form text used by the cinematic templates. Images are not part of this. */
export interface StoryContent {
  scheduleDays: StoryDay[];
  womenAttire: string;
  menAttire: string;
  hotels: StoryHotel[];
  faqs: StoryFaq[];
  giftNote: string;
  directGiftDetails: string;
  chapters: StoryChapters;
}

export interface InviteData {
  eventCategory: EventCategory;
   language: LanguageCode;
  eyebrow: string;
  sacredVerse?: string;
  headline: string;
  subheadline: string;
  hostsLine: string;
  invitationMessage: string;
  honorees: {
    primaryName: string;
    primarySubtext?: string;
    secondaryName?: string;
    secondarySubtext?: string;
    monogram?: string;
    photoUrl?: string;
       photoAssetId?: string;
  };
  primaryDateISO: string;
  displayDate: string;
  displayTime: string;
  displayDay?: string;
  displayDayNumber?: string;
  displayMonthYear?: string;
  lunarOrSubDate?: string;
  venue: {
    name: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    mapQueryOrUrl: string;
    hotelRecommendation?: {
      name: string;
      address: string;
      note?: string;
    };
  };
  itinerary: ItineraryItem[];
  dressCode?: {
    title: string;
    note?: string;
    swatches: string[];
  };
  registry?: RegistryLink[];
  rsvp: {
    enabled: boolean;
    deadlineText: string;
    whatsappNumber?: string;
  };
  yaadeinGallery: {
    enabled: boolean;
    eventSlug: string;
    ctaLabel: string;
    subtitle: string;
    guestPin?: string;
     showPin?: boolean;
  };
  audio: {
    enabled: boolean;
    trackLabel: string;
     presetId?: string;
    audioUrl?: string;
    sourceType?: "preset" | "upload" | "url";
    fileName?: string;
    rightsConfirmed?: boolean;
    rightsConfirmedAt?: string;
  };
  openingVideo?: {
    enabled: boolean;
    videoId?: string;
  };
  story?: StoryContent;
  closing: {
    heading: string;
    note: string;
    signature: string;
  };
}

export interface RsvpSubmission {
  guestName: string;
  attending: "yes" | "no";
  guestCount: number;
  selectedEventIds: string[];
  mealPreference?: string;
  note?: string;
}

export interface TemplateProps {
  data: InviteData;
  mode?: "live" | "preview" | "edit";
  viewportMode?: "mobile" | "desktop";
  revealOverride?: RevealStyle;
  onRsvpSubmit?: (payload: RsvpSubmission) => void;
  onFieldSelect?: (fieldKey: string) => void;
}

export interface TemplateMetadata {
  id: string;
  name: string;
  category: EventCategory;
  tagline: string;
  aesthetic: string;
  revealStyle: RevealStyle;
  badge?: string;
  palette: {
    bg: string;
    surface: string;
    text: string;
    accent: string;
    muted: string;
  };
  fonts: {
    display: string;
    script?: string;
    body: string;
  };
}

export type TemplateLoader = () => Promise<{ default: ComponentType<TemplateProps> }>;

export interface CategoryMeta {
  id: EventCategory;
  label: string;
  emoji: string;
  description: string;
}
