import type { ComponentType } from "react";

export type EventCategory =
  | "wedding"
  // | "engagement"
  | "birthday"
  // | "graduation"
  // | "corporate"
  // | "anniversary"
  // | "baby-shower"
  // | "other";

export type RevealStyle =
  | "wax-seal"
  | "curtain"
  | "sliding-doors"
  | "ribbon"
  | "spotlight"
  | "video"
  | "none";

export type TemplateTier = "signature" | "atelier" | "royal";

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

export interface InviteData {
  eventCategory: EventCategory;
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
    contactEmail?: string;
    whatsappNumber?: string;
    askMealPreference?: boolean;
    askPlusOne?: boolean;
    allowPerEventSelection?: boolean;
  };
  yaadeinGallery: {
    enabled: boolean;
    eventSlug: string;
    ctaLabel: string;
    subtitle: string;
    guestPin?: string;
  };
  audio: {
    enabled: boolean;
    trackLabel: string;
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
  tier: TemplateTier;
  priceInr: number;
  priceUsd: number;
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
