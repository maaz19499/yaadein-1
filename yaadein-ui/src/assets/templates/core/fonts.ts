export const TEMPLATE_GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..800;1,6..96,400..600&family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=DM+Serif+Display:ital@0;1&family=Great+Vibes&family=Italianno&family=Montserrat:wght@300;400;500;600;700&family=Petit+Formal+Script&family=Playfair+Display:ital,wght@0,400..700;1,400..600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap";

export const CATEGORY_LIST = [
  {
    id: "wedding" as const,
    label: "Wedding",
    emoji: "💍",
    description: "Cinematic, Nikah, Phere, Anand Karaj, Chapel & Palace Suites",
  },
  {
    id: "birthday" as const,
    label: "Birthday",
    emoji: "🎂",
    description: "Kids Themes, Milestone Galas & Garden Brunches",
  },
] as const;
