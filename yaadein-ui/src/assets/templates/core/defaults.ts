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
  // engagement: {
  //   eventCategory: "engagement",
  //   eyebrow: "FOREVER BEGINS WITH A PROMISE",
  //   sacredVerse: "Two souls, one timeless chapter",
  //   headline: "Rhea & Kabir",
  //   subheadline: "Invite you to raise a glass at their Ring Ceremony & Cocktail Soiree",
  //   hostsLine: "Hosted by The Malhotra & Bedi Families",
  //   invitationMessage:
  //     "Join us for champagne, acoustic jazz, and an unforgettable twilight celebration as Rhea and Kabir exchange rings.",
  //   honorees: {
  //     primaryName: "Rhea Malhotra",
  //     primarySubtext: "D/o Meera & Sanjay Malhotra, New Delhi",
  //     secondaryName: "Kabir Bedi",
  //     secondarySubtext: "S/o Kavita & Arjun Bedi, Mumbai",
  //     monogram: "R · K",
  //     photoUrl:
  //       "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  //   },
  //   primaryDateISO: "2027-10-18T19:30:00+05:30",
  //   displayDate: "Sunday, 18 October 2027",
  //   displayTime: "7:30 PM Onwards",
  //   lunarOrSubDate: "Sunset Cocktails at 7:00 PM · Ring Exchange at 8:30 PM",
  //   venue: {
  //     name: "The Lodhi Conservatory",
  //     addressLine1: "Lodhi Road, CGO Complex",
  //     addressLine2: "New Delhi 110003",
  //     city: "New Delhi",
  //     mapQueryOrUrl: "The Lodhi New Delhi",
  //     hotelRecommendation: {
  //       name: "The Lodhi Suites",
  //       address: "Lodhi Road, New Delhi",
  //       note: "Valet at East Gate",
  //     },
  //   },
  //   itinerary: [
  //     {
  //       id: "roka",
  //       title: "Intimate Roka & Tea",
  //       date: "Sunday, 18 Oct",
  //       time: "5:30 PM – 6:45 PM",
  //       venueName: "Courtyard Salon",
  //       address: "The Lodhi, New Delhi",
  //       mealOrDressNote: "Close Family",
  //       mapQuery: "The Lodhi New Delhi",
  //     },
  //     {
  //       id: "ring",
  //       title: "Ring Ceremony & Champagne Soiree",
  //       date: "Sunday, 18 Oct",
  //       time: "7:30 PM – Midnight",
  //       venueName: "The Glass Conservatory",
  //       address: "The Lodhi, New Delhi",
  //       mealOrDressNote: "Cocktail Couture & Rose Gold",
  //       mapQuery: "The Lodhi New Delhi",
  //     },
  //   ],
  //   dressCode: {
  //     title: "Twilight Cocktail Glam",
  //     note: "Champagne, Midnight Navy, Blush & Charcoal",
  //     swatches: ["#0F172A", "#E2B49A", "#F7E7CE", "#4A2535"],
  //   },
  //   rsvp: {
  //     enabled: true,
  //     deadlineText: "Kindly confirm by 05 October 2027",
  //     contactEmail: "rsvp@rheakabir.com",
  //     askMealPreference: true,
  //     askPlusOne: true,
  //     allowPerEventSelection: true,
  //   },
  //   yaadeinGallery: {
  //     enabled: false,
  //     eventSlug: "rhea-kabir-engagement",
  //     ctaLabel: "Share Engagement Moments on Yaadein",
  //     subtitle: "Scan or tap to view the live engagement photo stream",
  //     guestPin: "1810",
  //   },
  //   audio: {
  //     enabled: true,
  //     trackLabel: "Velvet Jazz — Instrumental",
  //   },
  //   closing: {
  //     heading: "Here's to Forever",
  //     note: "Can't wait to celebrate under the stars with you.",
  //     signature: "Rhea & Kabir",
  //   },
  // },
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
  },
  // graduation: {
  //   eventCategory: "graduation",
  //   eyebrow: "CLASS OF 2027 · HONOURS CONVOCATION",
  //   sacredVerse: "Per Aspera Ad Astra — Through Hardship to the Stars",
  //   headline: "Ananya Rao, M.Des",
  //   subheadline: "Invites you to her Graduation Ceremony & Celebratory Dinner",
  //   hostsLine: "With Proud Parents Dr. Kavitha & Prof. Raghav Rao",
  //   invitationMessage:
  //     "After late studio nights, countless prototypes, and unforgettable friendships, the tassel is finally turning. Come celebrate this milestone with us.",
  //   honorees: {
  //     primaryName: "Ananya Rao",
  //     primarySubtext: "Master of Design · Summa Cum Laude · IDC School of Design",
  //     monogram: "AR '27",
  //     photoUrl:
  //       "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80",
  //   },
  //   primaryDateISO: "2027-05-22T16:00:00+05:30",
  //   displayDate: "Saturday, 22 May 2027",
  //   displayTime: "4:00 PM Ceremony · 7:30 PM Dinner",
  //   lunarOrSubDate: "Convocation Hall Seating Closes 3:45 PM",
  //   venue: {
  //     name: "Convocation Amphitheatre & Courtyard",
  //     addressLine1: "Powai Campus, Main Academic Avenue",
  //     addressLine2: "Mumbai 400076",
  //     city: "Mumbai",
  //     mapQueryOrUrl: "IIT Bombay Convocation Hall",
  //     hotelRecommendation: {
  //       name: "Meluha The Fern, Powai",
  //       address: "Hiranandani Gardens, Powai",
  //       note: "10 mins from Main Gate",
  //     },
  //   },
  //   itinerary: [
  //     {
  //       id: "convocation",
  //       title: "Cap & Gown Convocation",
  //       date: "Saturday, 22 May",
  //       time: "4:00 PM – 6:00 PM",
  //       venueName: "Main Convocation Hall",
  //       address: "Powai Campus",
  //       mealOrDressNote: "Smart Formal",
  //       mapQuery: "IIT Bombay Convocation Hall",
  //     },
  //     {
  //       id: "dinner",
  //       title: "Grad Toast & Family Dinner",
  //       date: "Saturday, 22 May",
  //       time: "7:30 PM – 10:30 PM",
  //       venueName: "The Glasshouse Bistro",
  //       address: "Hiranandani Gardens, Powai",
  //       mealOrDressNote: "Buffet & Acoustic Live Trio",
  //       mapQuery: "Hiranandani Gardens Powai",
  //     },
  //   ],
  //   dressCode: {
  //     title: "Oxford Tailored & Ivory",
  //     note: "Smart Semi-Formal",
  //     swatches: ["#16302B", "#D4A853", "#F7F3EB", "#1E293B"],
  //   },
  //   rsvp: {
  //     enabled: true,
  //     deadlineText: "Please RSVP by 10 May 2027",
  //     contactEmail: "ananya.rao@alumni.edu",
  //     askMealPreference: true,
  //     askPlusOne: true,
  //     allowPerEventSelection: true,
  //   },
  //   yaadeinGallery: {
  //     enabled: false,
  //     eventSlug: "ananya-class-of-2027",
  //     ctaLabel: "Upload Convocation Photos to Yaadein",
  //     subtitle: "Shared family & batchmate gallery with instant portrait matching",
  //     guestPin: "2027",
  //   },
  //   audio: {
  //     enabled: true,
  //     trackLabel: "Academic Strings — Chime",
  //   },
  //   closing: {
  //     heading: "Onward to the Next Chapter",
  //     note: "Thank you for cheering me on every step of the journey.",
  //     signature: "Ananya & Family",
  //   },
  // },
  // corporate: {
  //   eventCategory: "corporate",
  //   eyebrow: "ANNUAL LEADERSHIP & DESIGN SUMMIT",
  //   sacredVerse: "Building Quietly Iconic Products at Scale",
  //   headline: "Aether Summit 2027",
  //   subheadline: "An invitation-only gathering of founders, product architects & investors",
  //   hostsLine: "Presented by Aether Ventures & Yaadein Labs",
  //   invitationMessage:
  //     "Join 180 executive leaders for keynotes, closed-door roundtables, and an evening culinary reception overlooking the Bengaluru skyline.",
  //   honorees: {
  //     primaryName: "Aether Summit 2027",
  //     primarySubtext: "Edition IV · Designing the Next Decade of Consumer AI",
  //     monogram: "Æ27",
  //     photoUrl:
  //       "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
  //   },
  //   primaryDateISO: "2027-09-16T14:00:00+05:30",
  //   displayDate: "Thursday, 16 September 2027",
  //   displayTime: "2:00 PM – 10:30 PM",
  //   lunarOrSubDate: "Badge Check-In Opens at 1:15 PM",
  //   venue: {
  //     name: "The Leela Palace — Grand Ballroom",
  //     addressLine1: "23 HAL Old Airport Road",
  //     addressLine2: "Bengaluru, Karnataka 560008",
  //     city: "Bengaluru",
  //     mapQueryOrUrl: "The Leela Palace Bengaluru",
  //     hotelRecommendation: {
  //       name: "The Leela Palace Executive Wing",
  //       address: "HAL Old Airport Road, Bengaluru",
  //       note: "Corporate Delegate Rate Code: AETHER27",
  //     },
  //   },
  //   itinerary: [
  //     {
  //       id: "keynotes",
  //       title: "Opening Keynotes & Fireside Chat",
  //       date: "Thursday, 16 Sep",
  //       time: "2:00 PM – 5:30 PM",
  //       venueName: "Royal Ballroom",
  //       address: "The Leela Palace",
  //       mealOrDressNote: "Business Smart",
  //       mapQuery: "The Leela Palace Bengaluru",
  //     },
  //     {
  //       id: "gala",
  //       title: "Executive Cocktail & Tasting Dinner",
  //       date: "Thursday, 16 Sep",
  //       time: "7:00 PM – 10:30 PM",
  //       venueName: "Citrus Terrace",
  //       address: "The Leela Palace",
  //       mealOrDressNote: "Cocktail Formal · Curated 5-Course Menu",
  //       mapQuery: "The Leela Palace Bengaluru",
  //     },
  //   ],
  //   dressCode: {
  //     title: "Executive Smart / Evening Tailored",
  //     note: "Monochrome, Slate & Deep Navy",
  //     swatches: ["#0F172A", "#334155", "#C4622D", "#F8FAFC"],
  //   },
  //   rsvp: {
  //     enabled: true,
  //     deadlineText: "Confirm seat allocation by 01 September 2027",
  //     contactEmail: "concierge@aethersummit.io",
  //     askMealPreference: true,
  //     askPlusOne: false,
  //     allowPerEventSelection: true,
  //   },
  //   yaadeinGallery: {
  //     enabled: false,
  //     eventSlug: "aether-summit-2027",
  //     ctaLabel: "Access Speaker & Event Photo Vault",
  //     subtitle: "Get your stage & networking headshots automatically via Yaadein AI",
  //     guestPin: "2709",
  //   },
  //   audio: {
  //     enabled: false,
  //     trackLabel: "Minimal Ambient",
  //   },
  //   closing: {
  //     heading: "We Look Forward to Welcoming You",
  //     note: "Your digital QR badge will be issued upon RSVP confirmation.",
  //     signature: "Aether Organizing Committee",
  //   },
  // },
  // anniversary: {
  //   eventCategory: "anniversary",
  //   eyebrow: "TWENTY-FIVE YEARS OF TOGETHERNESS",
  //   sacredVerse: "A quarter-century of laughter, grace & enduring love",
  //   headline: "Sunita & Rajesh",
  //   subheadline: "Celebrating their Silver Jubilee 25th Wedding Anniversary",
  //   hostsLine: "With Love from Their Children, Rohan & Rhea",
  //   invitationMessage:
  //     "Twenty-five years ago they promised a lifetime. Join our family for an intimate candlelit evening honoring their silver milestone.",
  //   honorees: {
  //     primaryName: "Sunita & Rajesh Khanna",
  //     primarySubtext: "Married 12 December 2002 · Celebrating 25 Golden Years",
  //     monogram: "25",
  //     photoUrl:
  //       "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=80",
  //   },
  //   primaryDateISO: "2027-12-12T19:30:00+05:30",
  //   displayDate: "Sunday, 12 December 2027",
  //   displayTime: "7:30 PM Onwards",
  //   lunarOrSubDate: "Vow Renewal at 8:15 PM · Gala Dinner at 9:00 PM",
  //   venue: {
  //     name: "Taj Mahal Palace — Crystal Room",
  //     addressLine1: "Apollo Bunder, Colaba",
  //     addressLine2: "Mumbai 400001",
  //     city: "Mumbai",
  //     mapQueryOrUrl: "Taj Mahal Palace Mumbai",
  //   },
  //   itinerary: [
  //     {
  //       id: "vows",
  //       title: "Silver Vow Renewal & Champagne Toast",
  //       date: "Sunday, 12 Dec",
  //       time: "7:30 PM – 8:45 PM",
  //       venueName: "Sea Lounge Terrace",
  //       address: "Taj Mahal Palace, Colaba",
  //       mealOrDressNote: "Silver, Pearl & Midnight",
  //       mapQuery: "Taj Mahal Palace Mumbai",
  //     },
  //     {
  //       id: "dinner",
  //       title: "Candlelit Jubilee Dinner & Retro Band",
  //       date: "Sunday, 12 Dec",
  //       time: "9:00 PM – Midnight",
  //       venueName: "Crystal Ballroom",
  //       address: "Taj Mahal Palace, Colaba",
  //       mealOrDressNote: "Sit-down Dinner & Live Violins",
  //       mapQuery: "Taj Mahal Palace Mumbai",
  //     },
  //   ],
  //   dressCode: {
  //     title: "Silver, Ivory & Classic Black",
  //     note: "Formal Evening Attire",
  //     swatches: ["#E2E8F0", "#64748B", "#1E293B", "#D4A853"],
  //   },
  //   rsvp: {
  //     enabled: true,
  //     deadlineText: "Kindly RSVP by 25 November 2027",
  //     contactEmail: "khannajubilee25@gmail.com",
  //     askMealPreference: true,
  //     askPlusOne: true,
  //     allowPerEventSelection: true,
  //   },
  //   yaadeinGallery: {
  //     enabled: false,
  //     eventSlug: "sunita-rajesh-25",
  //     ctaLabel: "Share Memory Archive on Yaadein",
  //     subtitle: "Upload throwback photos & tonight's celebrations in one album",
  //     guestPin: "2525",
  //   },
  //   audio: {
  //     enabled: true,
  //     trackLabel: "Nostalgic Piano — Waltz",
  //   },
  //   closing: {
  //     heading: "To Many More Decades",
  //     note: "Your blessings and warm memories mean the world to our family.",
  //     signature: "Rohan, Rhea & The Khanna Family",
  //   },
  // },

  // "baby-shower": {
  //   eventCategory: "baby-shower",
  //   eyebrow: "A LITTLE MIRACLE IS ON THE WAY",
  //   sacredVerse: "Ten tiny fingers, ten tiny toes, and a lifetime of love",
  //   headline: "Baby Sengupta",
  //   subheadline: "Join us for a Sunlit Garden Baby Shower & Blessings Brunch",
  //   hostsLine: "Celebrating Parents-to-Be: Nisha & Dev Sengupta",
  //   invitationMessage:
  //     "Before sleepless nights and tiny footsteps take over, gather with us for warm tea, games, heartfelt blessings, and sweet treats.",
  //   honorees: {
  //     primaryName: "Nisha & Dev",
  //     primarySubtext: "Welcoming Baby Sengupta · Expected January 2028",
  //     monogram: "Baby S",
  //     photoUrl:
  //       "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80",
  //   },
  //   primaryDateISO: "2027-11-06T11:30:00+05:30",
  //   displayDate: "Saturday, 06 November 2027",
  //   displayTime: "11:30 AM – 3:00 PM",
  //   lunarOrSubDate: "Godh Bharai Blessing Ritual at 12:15 PM",
  //   venue: {
  //     name: "Olive Bar & Kitchen Courtyard",
  //     addressLine1: "14 Union Park, Khar West",
  //     addressLine2: "Mumbai 400052",
  //     city: "Mumbai",
  //     mapQueryOrUrl: "Olive Bar and Kitchen Bandra Mumbai",
  //   },
  //   itinerary: [
  //     {
  //       id: "blessing",
  //       title: "Welcome Mocktails & Blessing Wishes",
  //       date: "Saturday, 06 Nov",
  //       time: "11:30 AM – 12:45 PM",
  //       venueName: "White Banyan Courtyard",
  //       address: "Olive, Khar West",
  //       mealOrDressNote: "Soft Pastels & Linen",
  //       mapQuery: "Olive Bar and Kitchen Bandra Mumbai",
  //     },
  //     {
  //       id: "brunch",
  //       title: "Garden Brunch & Baby Trivia",
  //       date: "Saturday, 06 Nov",
  //       time: "1:00 PM – 3:00 PM",
  //       venueName: "Glass Verandah",
  //       address: "Olive, Khar West",
  //       mealOrDressNote: "Artisanal Brunch & Gelato Bar",
  //       mapQuery: "Olive Bar and Kitchen Bandra Mumbai",
  //     },
  //   ],
  //   dressCode: {
  //     title: "Cashmere, Sage & Buttercream",
  //     note: "Breezy Daytime Brunch Attire",
  //     swatches: ["#E9DFD3", "#A7B8A5", "#F3D5CE", "#D4A853"],
  //   },
  //   registry: [{ label: "Little Wishlist Registry", url: "https://yaadein.app" }],
  //   rsvp: {
  //     enabled: true,
  //     deadlineText: "Kindly RSVP by 28 October 2027",
  //     askMealPreference: true,
  //     askPlusOne: true,
  //     allowPerEventSelection: false,
  //   },
  //   yaadeinGallery: {
  //     enabled: false,
  //     eventSlug: "baby-sengupta-shower",
  //     ctaLabel: "Share Baby Shower Snaps on Yaadein",
  //     subtitle: "Collect every candid smile for Baby Sengupta's keepsake album",
  //     guestPin: "0611",
  //   },
  //   audio: {
  //     enabled: true,
  //     trackLabel: "Music Box Lullaby",
  //   },
  //   closing: {
  //     heading: "Wrapped in Love Already",
  //     note: "Bring a favorite childhood book with a note inside instead of a card.",
  //     signature: "Nisha, Dev & Grandparents-to-Be",
  //   },
  // },

  // other: {
  //   eventCategory: "other",
  //   eyebrow: "GRIHA PRAVESH & HOUSEWARMING SOIREE",
  //   sacredVerse: "ॐ भूर्भुवः स्वः — May this home overflow with light & warmth",
  //   headline: "The Sharma Residence",
  //   subheadline: "Inviting you to bless our new home with love, laughter & dinner",
  //   hostsLine: "Priya, Siddharth & Little Kabir Sharma",
  //   invitationMessage:
  //     "After months of dreaming, sketching, and packing boxes, our doors are finally open! Come celebrate our Griha Pravesh Pooja followed by an evening terrace dinner.",
  //   honorees: {
  //     primaryName: "Villa 14, Palm Meadows",
  //     primarySubtext: "A Warm New Beginning for The Sharma Family",
  //     monogram: "S14",
  //     photoUrl:
  //       "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
  //   },
  //   primaryDateISO: "2027-10-24T17:00:00+05:30",
  //   displayDate: "Sunday, 24 October 2027",
  //   displayTime: "5:00 PM Pooja · 7:30 PM Dinner",
  //   lunarOrSubDate: "Auspicious Griha Pravesh Muhurat 5:15 PM",
  //   venue: {
  //     name: "Villa 14, Palm Meadows",
  //     addressLine1: "Ramagondanahalli, Whitefield",
  //     addressLine2: "Bengaluru 560066",
  //     city: "Bengaluru",
  //     mapQueryOrUrl: "Palm Meadows Whitefield Bengaluru",
  //   },
  //   itinerary: [
  //     {
  //       id: "pooja",
  //       title: "Griha Pravesh Pooja & Prasad",
  //       date: "Sunday, 24 Oct",
  //       time: "5:00 PM – 6:30 PM",
  //       venueName: "Main Foyer & Living Court",
  //       address: "Villa 14, Palm Meadows",
  //       mealOrDressNote: "Festive Indian Casual",
  //       mapQuery: "Palm Meadows Whitefield Bengaluru",
  //     },
  //     {
  //       id: "dinner",
  //       title: "Lantern Terrace Dinner",
  //       date: "Sunday, 24 Oct",
  //       time: "7:30 PM – 10:30 PM",
  //       venueName: "Garden Lawn",
  //       address: "Villa 14, Palm Meadows",
  //       mealOrDressNote: "Chaat Counter, Chai & Dinner",
  //       mapQuery: "Palm Meadows Whitefield Bengaluru",
  //     },
  //   ],
  //   dressCode: {
  //     title: "Festive Ivory, Saffron & Gold",
  //     note: "Comfortable Festive Wear",
  //     swatches: ["#FAF3E0", "#D97706", "#991B1B", "#2D7A5F"],
  //   },
  //   rsvp: {
  //     enabled: true,
  //     deadlineText: "Let us know by 18 October",
  //     askMealPreference: true,
  //     askPlusOne: true,
  //     allowPerEventSelection: true,
  //   },
  //   yaadeinGallery: {
  //     enabled: false,
  //     eventSlug: "sharma-griha-pravesh",
  //     ctaLabel: "Share Housewarming Memories on Yaadein",
  //     subtitle: "Capture our very first evening in Villa 14 together",
  //     guestPin: "1400",
  //   },
  //   audio: {
  //     enabled: true,
  //     trackLabel: "Flute & Tanpura — Morning Raag",
  //   },
  //   closing: {
  //     heading: "Our Doors Are Always Open",
  //     note: "Your warm presence is the finest blessing for our new walls.",
  //     signature: "Priya & Siddharth",
  //   },
  // },
};

export function resolveEventCategory(rawType?: string): EventCategory {
  const normalized = (rawType ?? "").toLowerCase().trim();
  if (normalized === "wedding") return "wedding";
  // if (normalized === "engagement") return "engagement";
  if (normalized === "birthday") return "birthday";
  // if (normalized === "graduation") return "graduation";
  // if (normalized === "corporate") return "corporate";
  // if (normalized === "anniversary") return "anniversary";
  // if (normalized === "baby-shower" || normalized === "baby shower") return "baby-shower";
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
