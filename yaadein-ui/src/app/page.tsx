import type { Metadata } from "next"
import { Navbar } from "@/components/organisms/Navbar"
import { InvitesHeroSection } from "@/components/organisms/InvitesHeroSection"
import { InvitesHowItWorksSection } from "@/components/organisms/InvitesHowItWorksSection"
import { TemplateShowcaseSection } from "@/components/organisms/TemplateShowcaseSection"
import { PricingTeaserSection } from "@/components/organisms/PricingTeaserSection"
import { QrShareCardSection } from "@/components/organisms/QrShareCardSection"
import { Footer } from "@/components/organisms/Footer"

export const metadata: Metadata = {
  title: "Yaadein — Digital Invitations for Weddings & Birthdays",
  description:
    "Pick a beautifully designed template, add your details and share one link on WhatsApp. Digital wedding and birthday invitations for Indian celebrations, one flat price.",
  keywords: [
    "digital invitation",
    "wedding invitation",
    "birthday invitation",
    "online invitation",
    "WhatsApp invitation",
    "Indian wedding",
  ],
  openGraph: {
    title: "Yaadein — Digital Invitations for Weddings & Birthdays",
    description: "Your invitation, beautifully designed. Shared with one link.",
    type: "website",
  },
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary">
      <Navbar />
      <main>
        <InvitesHeroSection />
        <InvitesHowItWorksSection />
        <TemplateShowcaseSection />
        <PricingTeaserSection />
        <QrShareCardSection />
      </main>
      <Footer />
    </div>
  )
}
