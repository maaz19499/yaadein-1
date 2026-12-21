import type { TemplateLoader } from "../core/types";

/**
 * Dynamic import map enabling automatic Next.js per-template code splitting.
 * Adding a new template only requires adding 1 metadata entry and 1 loader line.
 */
export const TEMPLATE_LOADERS: Record<string, TemplateLoader> = {
  // Wedding (Cinematic Story + Cultural Illustrated + Couture)
  "wedding-mediterranean-balcony": () => import("../categories/wedding/MediterraneanBalconyDoors"),
  "wedding-azure-sea-vows": () => import("../categories/wedding/AzureSeaVowsCinematic"),
  "wedding-muslim-nikah": () => import("../categories/wedding/MuslimNikahSilk"),
  "wedding-marwari-mehendi": () => import("../categories/wedding/MarwariUmbrellaMehendi"),
  "wedding-hindu-phere": () => import("../categories/wedding/HinduMandapPhere"),
  "wedding-christian-chapel": () => import("../categories/wedding/ChristianChapelFlorals"),
  "wedding-jain-heritage": () => import("../categories/wedding/JainAhimsaHeritage"),
  "wedding-sikh-anand-karaj": () => import("../categories/wedding/SikhAnandKarajRoyal"),
  "wedding-emerald-jharokha": () => import("../categories/wedding/EmeraldJharokhaRoyal"),
  "wedding-burgundy-wax-seal": () => import("../categories/wedding/BurgundyWaxSealRomance"),
  "wedding-udaipur-palace": () => import("../categories/wedding/UdaipurPalaceTerracotta"),
  "wedding-vogue-noir": () => import("../categories/wedding/VogueNoirEditorial"),
  "wedding-amalfi-botanical": () => import("../categories/wedding/AmalfiBotanicalSage"),

  // Engagement
  // "engagement-champagne-atelier": () => import("../categories/engagement/ChampagneDiamondAtelier"),
  // "engagement-midnight-velvet": () => import("../categories/engagement/MidnightVelvetRoseGold"),
  // "engagement-rosewater-mogra": () => import("../categories/engagement/RosewaterMograSoiree"),
  // "engagement-art-deco-gatsby": () => import("../categories/engagement/ArtDecoGatsbyGold"),
  // "engagement-minimalist-parchment": () => import("../categories/engagement/MinimalistParchmentSeal"),

  // Birthday (Kids Illustrated + Milestone)
  "birthday-princess-castle": () => import("../categories/birthday/PrincessEnchantedCastle"),
  "birthday-superhero-comic": () => import("../categories/birthday/SuperheroComicAction"),
  "birthday-space-galaxy": () => import("../categories/birthday/SpaceGalaxyExplorer"),
  "birthday-dino-safari": () => import("../categories/birthday/DinoJungleSafari"),
  "birthday-studio-noir": () => import("../categories/birthday/Studio54DiscoNoir"),
  "birthday-pastel-confetti": () => import("../categories/birthday/PastelConfettiAtelier"),
  "birthday-champagne-toast": () => import("../categories/birthday/ChampagneToastSoiree"),
  "birthday-neon-electric": () => import("../categories/birthday/NeonArcadeElectric"),
  "birthday-sunlit-brunch": () => import("../categories/birthday/SunlitGardenBrunch"),

  // Graduation
  // "graduation-ivy-crest": () => import("../categories/graduation/IvyLeagueCrestClassic"),
  // "graduation-obsidian-gold": () => import("../categories/graduation/ObsidianGoldMortarboard"),
  // "graduation-modern-editorial": () => import("../categories/graduation/ModernEditorialSerif"),
  // "graduation-polaroid-journal": () => import("../categories/graduation/CampusPolaroidScrapbook"),
  // "graduation-minimalist-laurel": () => import("../categories/graduation/MinimalistLaurelInk"),

  // Corporate
  // "corporate-davos-executive": () => import("../categories/corporate/DavosExecutiveKeynotes"),
  // "corporate-dark-glass": () => import("../categories/corporate/LinearDarkGlassSummit"),
  // "corporate-arch-monograph": () => import("../categories/corporate/ArchitecturalMonograph"),
  // "corporate-black-tie-gala": () => import("../categories/corporate/AnnualGalaBlackTie"),
  // "corporate-founder-fireside": () => import("../categories/corporate/FounderFiresideStudio"),

  // // Anniversary
  // "anniversary-silver-pearl": () => import("../categories/anniversary/SilverJubileePearl"),
  // "anniversary-golden-heritage": () => import("../categories/anniversary/Golden50thHeritage"),
  // "anniversary-ruby-velvet": () => import("../categories/anniversary/RubyVelvetEvening"),
  // "anniversary-olive-vows": () => import("../categories/anniversary/BotanicalOliveVows"),
  // "anniversary-keepsake-gazette": () => import("../categories/anniversary/EditorialKeepsakeGazette"),

  // // Baby Shower
  // "baby-cloud-cashmere": () => import("../categories/baby-shower/CloudCashmereNeutral"),
  // "baby-botanical-sage": () => import("../categories/baby-shower/BotanicalSageLinen"),
  // "baby-namakaran-lotus": () => import("../categories/baby-shower/MarigoldLotusNamakaran"),
  // "baby-blush-storybook": () => import("../categories/baby-shower/BlushButtercreamStorybook"),
  // "baby-celestial-lullaby": () => import("../categories/baby-shower/StarryCelestialLullaby"),

  // // Other
  // "other-griha-pravesh": () => import("../categories/other/GrihaPraveshTempleGold"),
  // "other-diwali-lights": () => import("../categories/other/DiwaliRoyalLights"),
  // "other-villa-aperitivo": () => import("../categories/other/MediterraneanVillaAperitivo"),
  // "other-velvet-lounge": () => import("../categories/other/VelvetLoungeAfterHours"),
  // "other-heirloom-letterpress": () => import("../categories/other/HeirloomLetterpressUniversal"),
};
