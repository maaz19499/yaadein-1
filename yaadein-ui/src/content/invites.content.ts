import { landingContent } from "@/content/landing.content"

const { price, body: liveUntil } = landingContent.pricing

// Copy for the /invites page. The price and the "live until" line are reused
// from landingContent.pricing so they are only ever changed in one place.
export const invitesContent = {
  intro: {
    sectionLabel: "DIGITAL INVITATIONS",
    heading: "Find the invitation that feels like your celebration",
    subheading:
      "Browse wedding and birthday designs, preview any of them, and send one link to all your guests.",
  },

  catalog: {
    sectionLabel: "TEMPLATES",
    heading: "Browse all templates",
    filterLabel: "Filter templates by category",
    allLabel: "All",
    empty: "No templates in this category yet.",
  },

  pricing: {
    sectionLabel: "PRICING",
    heading: "One price. Every template.",
    price,
    priceNote: "per invitation, one-time",
    liveUntil,
    includedHeading: "What is included",
    included: [
      "Any template, wedding or birthday",
      "Your names, date, venue and message",
      "One shareable link for WhatsApp and more",
      "Opens on any phone, no app needed",
      "Stays live until 180 days after your event date",
    ],
    howItWorksHeading: "How it works",
  },

  faq: {
    sectionLabel: "FAQ",
    heading: "Questions, answered",
    items: [
      {
        question: "Does every template cost the same?",
        answer: `Yes. Every template is a flat ${price} per invitation, paid once. There are no subscriptions or hidden charges.`,
      },
      {
        question: "How long does my invitation stay live?",
        answer:
          "Your invitation page stays live until 180 days after your event date, so guests can open the link before and after the celebration.",
      },
      {
        question: "Can I preview a template before I pay?",
        answer:
          "Yes. Open any template from the catalog to see how it looks. You only pay when you decide to use it.",
      },
      {
        question: "Do my guests need to install an app?",
        answer:
          "No. Guests open your link in their phone browser. You can share it on WhatsApp or anywhere else you like.",
      },
      {
        question: "Which celebrations are covered?",
        answer:
          "Right now we have wedding and birthday templates, in a range of styles from traditional to modern.",
      },
    ],
  },
} as const
