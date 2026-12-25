import type { Metadata } from "next"
import { Navbar } from "@/components/organisms/Navbar"
import { InvitesIntroSection } from "@/components/organisms/InvitesIntroSection"
import { InvitesCatalogSection } from "@/components/organisms/InvitesCatalogSection"
import { InvitesPricingSection } from "@/components/organisms/InvitesPricingSection"
import { InvitesFaqSection } from "@/components/organisms/InvitesFaqSection"
import { Footer } from "@/components/organisms/Footer"

export const metadata: Metadata = {
  title: "Digital Invitations for Weddings & Birthdays | Yaadein",
  description:
    "Browse digital wedding and birthday invitation templates. Add your details and share one link on WhatsApp. One flat price for every template.",
  openGraph: {
    title: "Digital Invitations for Weddings & Birthdays | Yaadein",
    description:
      "Browse digital wedding and birthday invitation templates and share one link with all your guests.",
    type: "website",
  },
}

export default function InvitesPage() {
  return (
    <div className="min-h-screen bg-surface-primary">
      <Navbar />
      <main>
        <InvitesIntroSection />
        <InvitesCatalogSection />
        <InvitesPricingSection />
        <InvitesFaqSection />
      </main>
      <Footer />
    </div>
  )
}
