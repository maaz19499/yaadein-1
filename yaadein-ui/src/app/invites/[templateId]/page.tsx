import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Navbar } from "@/components/organisms/Navbar"
import { Footer } from "@/components/organisms/Footer"
import { InvitePreviewClient } from "@/components/organisms/InvitePreviewClient"
import { Badge } from "@/components/atoms/Badge"
import { Button } from "@/components/atoms/Button"
import { landingContent } from "@/content/landing.content"
import { isInvitesCustomizeEnabled } from "@/lib/featureFlags"
import { buildThemeData } from "@/assets/templates/core/sampleData"
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata"

interface InviteTemplatePageProps {
  params: Promise<{ templateId: string }>
}

export function generateStaticParams() {
  return TEMPLATE_METADATA.map((template) => ({ templateId: template.id }))
}

export async function generateMetadata({ params }: InviteTemplatePageProps): Promise<Metadata> {
  const { templateId } = await params
  const template = TEMPLATE_METADATA.find((t) => t.id === templateId)
  if (!template) return {}

  const title = `${template.name} ${template.category} invitation | Yaadein`
  return {
    title,
    description: template.tagline,
    openGraph: {
      title,
      description: template.tagline,
      type: "website",
    },
  }
}

export default async function InviteTemplatePage({ params }: InviteTemplatePageProps) {
  const { templateId } = await params
  const template = TEMPLATE_METADATA.find((t) => t.id === templateId)
  if (!template) notFound()

  const { price, priceNote } = landingContent.pricing
  const customizeEnabled = isInvitesCustomizeEnabled()
  const data = buildThemeData(template.category, template.id)

  return (
    <div className="min-h-screen bg-surface-primary">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Link
          href="/invites#catalog"
          className="inline-flex items-center gap-2 font-body text-sm font-bold text-brand-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All templates
        </Link>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default" className="capitalize">{template.category}</Badge>
              {template.badge && <Badge variant="premium">{template.badge}</Badge>}
            </div>
            <h1 className="font-display text-h2 font-semibold text-text-primary">{template.name}</h1>
            <p className="max-w-xl font-body text-body text-text-secondary">{template.tagline}</p>
            <p className="font-body text-sm text-text-muted">
              <span className="font-bold text-text-primary">{price}</span> {priceNote}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            {customizeEnabled ? (
              <Button variant="primary" size="lg" asChild>
                <Link href={`/dashboard/invitations/new?template=${encodeURIComponent(template.id)}`}>
                  Customize this template
                </Link>
              </Button>
            ) : (
              <Button variant="primary" size="lg" disabled>
                Launching soon
              </Button>
            )}
          </div>
        </div>

        <p className="mt-8 font-body text-xs text-text-muted">
          Preview with sample names and photos. Yours will use your own details.
        </p>
        <InvitePreviewClient templateId={template.id} data={data} className="mt-3" />
      </main>
      <Footer />
    </div>
  )
}
