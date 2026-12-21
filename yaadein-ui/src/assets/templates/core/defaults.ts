import type { Event } from "@/types/api/events.types";
import type { EventCategory, InviteData } from "./types";

export const DEFAULT_INVITE_DATA: Record<EventCategory, InviteData> = {
  wedding: {
    eventCategory: "wedding",
    eyebrow: "TOGETHER WITH THEIR FAMILIES",
    sacredVerse: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    headline: "Aarav & Meher",
    subheadline: "Request the honour of your presence at the celebration of their wedding",
    hostsLine: "Mrs. & Mr. Vikramaditya Kapoor · Jaipur",
    invitationMessage:
      "With grateful hearts and joyous blessings, we invite you to celebrate two days of music, sacred vows, and timeless memories under the Jaipur sky.",
    honorees: {
      primaryName: "Meher Qureshi",
      primarySubtext: "D/o Mrs. Shabnam & Mr. Tariq Qureshi, Udaipur",
      secondaryName: "Aarav Kapoor",
      secondarySubtext: "S/o Mrs. Nandini & Mr. Vikramaditya Kapoor, Jaipur",
      monogram: "M & A",
      photoUrl:
        "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
    },
    primaryDateISO: "2027-11-28T19:00:00+05:30",
    displayDate: "Saturday, 28 November 2027",
    displayTime: "7:00 PM Onwards",
    lunarOrSubDate: "Kartik Shukla Chaturdashi · Muhurat 7:35 PM",
    venue: {
      name: "Rambagh Palace Lawns",
      addressLine1: "Bhawani Singh Road, Rambagh",
      addressLine2: "Jaipur, Rajasthan 302005",
      city: "Jaipur",
      mapQueryOrUrl: "Rambagh Palace Jaipur",
      hotelRecommendation: {
        name: "Taj Jai Mahal Palace",
        address: "Jacob Road, Civil Lines, Jaipur 302006",
        note: "Shuttle service every 20 mins · Code: YD-MA27",
      },
    },
    itinerary: [
      {
        id: "mehendi",
        title: "Sunlit Mehendi & Sufi Brunch",
        date: "Friday, 27 Nov",
        time: "12:30 PM – 4:30 PM",
        lunarOrSubNote: "Courtyard Marigold Garden",
        venueName: "Suvarna Mahal Courtyard",
        address: "Rambagh Palace, Jaipur",
        mealOrDressNote: "Attire: Sage, Lime & Sunlit Florals",
        mapQuery: "Rambagh Palace Jaipur",
      },
      {
        id: "sangeet",
        title: "Royal Sangeet Gala",
        date: "Friday, 27 Nov",
        time: "8:00 PM Onwards",
        lunarOrSubNote: "Cocktails, Performances & Midnight Bites",
        venueName: "Durbar Ballroom",
        address: "Rambagh Palace, Jaipur",
        mealOrDressNote: "Attire: Indo-Western Jewel Tones",
        mapQuery: "Rambagh Palace Jaipur",
      },
      {
        id: "ceremony",
        title: "Wedding Ceremony & Grand Feast",
        date: "Saturday, 28 Nov",
        time: "7:00 PM Onwards",
        lunarOrSubNote: "Baraat Assemble at 6:30 PM",
        venueName: "Rambagh Palace Lawns",
        address: "Bhawani Singh Road, Jaipur",
        mealOrDressNote: "Attire: Royal Heritage Silk & Ivory",
        mapQuery: "Rambagh Palace Jaipur",
      },
    ],
    dressCode: {
      title: "Royal Heritage & Jewel Tones",
      note: "Formal Indian Ethnic or Black Tie",
      swatches: ["#14362B", "#6A1B2E", "#D4A853", "#F3E7D3"],
    },
    registry: [
      { label: "Blessings & Honeymoon Fund", url: "https://yaadein.app" },
      { label: "Charity Endowment", url: "https://yaadein.app" },
    ],
    rsvp: {
      enabled: true,
      deadlineText: "Kindly RSVP by 10 November 2027",
      contactEmail: "concierge@aaravmeher.in",
      whatsappNumber: "+91 98200 11223",
      askMealPreference: true,
      askPlusOne: true,
      allowPerEventSelection: true,
    },
    yaadeinGallery: {
      enabled: false,
      eventSlug: "aarav-meher-jaipur",
      ctaLabel: "Open Yaadein Live Photo Wall",
      subtitle: "Upload candid clicks & find your portraits instantly with AI Face Search",
      guestPin: "2027",
    },
    audio: {
      enabled: true,
      trackLabel: "Sitar & Strings — Ambient",
    },
    closing: {
      heading: "With Love, Gratitude & Duas",
      note: "Your presence is the finest blessing we could ask for.",
      signature: "The Kapoor & Qureshi Families",
    },
  },
  birthday: {
    eventCategory: "birthday",
    eyebrow: "CHAPTER THIRTY · GOLDEN HOUR EDITION",
    sacredVerse: "Good company, louder laughs, late nights",
    headline: "Zoya Turns 30",
    subheadline: "An evening of vinyl grooves, rooftop cocktails & midnight cake",
    hostsLine: "Hosted by Zoya & Friends",
    invitationMessage:
      "Turning thirty deserves a proper toast. Come dressed to shimmer, sip something sparkling, and dance past midnight.",
    honorees: {
      primaryName: "Zoya Merchant",
      primarySubtext: "Celebrating Three Decades of Chaos & Grace",
      monogram: "Z30",
      photoUrl:
        "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80",
    },
    primaryDateISO: "2027-08-14T20:30:00+05:30",
    displayDate: "Saturday, 14 August 2027",
    displayTime: "8:30 PM – 2:00 AM",
    lunarOrSubDate: "Rooftop Terrace Opens 8:00 PM",
    venue: {
      name: "Aer Lounge — Four Seasons",
      addressLine1: "1/136 Dr. E. Moses Road, Worli",
      addressLine2: "Mumbai 400018",
      city: "Mumbai",
      mapQueryOrUrl: "AER Four Seasons Mumbai",
    },
    itinerary: [
      {
        id: "sunset-sips",
        title: "Welcome Aperitifs & Polaroids",
        date: "Saturday, 14 Aug",
        time: "8:30 PM – 9:45 PM",
        venueName: "Sky Deck",
        address: "Four Seasons, Worli",
        mealOrDressNote: "Signature Cocktails & Tapas",
        mapQuery: "AER Four Seasons Mumbai",
      },
      {
        id: "afterparty",
        title: "Midnight Cake & Vinyl Set",
        date: "Saturday, 14 Aug",
        time: "10:00 PM – 2:00 AM",
        venueName: "Main Glass Pavilion",
        address: "Four Seasons, Worli",
        mealOrDressNote: "DJ Set + Grazing Table",
        mapQuery: "AER Four Seasons Mumbai",
      },
    ],
    dressCode: {
      title: "Midnight Sparkle & Monochrome",
      note: "Elevated Party Chic — Bring Your Best Dancing Shoes",
      swatches: ["#111111", "#F59E0B", "#EC4899", "#F5F5F4"],
    },
    rsvp: {
      enabled: true,
      deadlineText: "Lock your spot by 08 August",
      askMealPreference: true,
      askPlusOne: true,
      allowPerEventSelection: false,
    },
    yaadeinGallery: {
      enabled: false,
      eventSlug: "zoya-dirty-thirty",
      ctaLabel: "Drop Party Pics in Yaadein",
      subtitle: "No blurry WhatsApp forwards — full-res gallery & AI face finder",
      guestPin: "3030",
    },
    audio: {
      enabled: true,
      trackLabel: "Midnight Groove — Synth",
    },
    closing: {
      heading: "No Gifts, Just Vibes",
      note: "Your presence on the dance floor is the only present needed.",
      signature: "Love, Zoya",
    },
  }
};

export function resolveEventCategory(rawType?: string): EventCategory {
  const normalized = (rawType ?? "").toLowerCase().trim();
  if (normalized === "birthday") return "birthday";
  return "wedding"; // need to update this to other later
}

/**
 * Maps an existing Yaadein Event record into editable InviteData without altering backend schemas.
 */
export function mapYaadeinEventToInviteData(event: Partial<Event>): InviteData {
  const category = resolveEventCategory(event.type);
  const base = DEFAULT_INVITE_DATA[category];
  const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : base.displayDate;

  return {
    ...base,
    headline: event.name || base.headline,
    primaryDateISO: event.date || base.primaryDateISO,
    displayDate: formattedDate,
    honorees: {
      ...base.honorees,
      photoUrl: event.coverPhotoUrl || base.honorees.photoUrl,
    },
    venue: {
      ...base.venue,
      city: event.city || base.venue.city,
    },
    yaadeinGallery: {
      ...base.yaadeinGallery,
      eventSlug: event.slug || base.yaadeinGallery.eventSlug,
      guestPin: event.guestPin || base.yaadeinGallery.guestPin,
    },
  };
}
