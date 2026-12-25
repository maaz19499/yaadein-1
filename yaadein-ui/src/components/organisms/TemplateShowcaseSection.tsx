import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/atoms/Button"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { TemplateCard } from "@/components/molecules/TemplateCard"
import { cn } from "@/lib/utils"
import { landingContent } from "@/content/landing.content"
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata"

export interface TemplateShowcaseSectionProps {
  className?: string
}

// A handful of templates, mixing wedding and birthday. Ids missing from the registry are skipped.
const FEATURED_IDS = [
  "wedding-emerald-jharokha",
  "birthday-princess-castle",
  "wedding-burgundy-wax-seal",
  "birthday-studio-noir",
  "wedding-udaipur-palace",
  "birthday-pastel-confetti",
]

const featured = FEATURED_IDS.flatMap((id) => {
  const template = TEMPLATE_METADATA.find((t) => t.id === id)
  return template ? [template] : []
})

export function TemplateShowcaseSection({ className }: TemplateShowcaseSectionProps) {
  const { sectionLabel, heading, subheading, cta } = landingContent.showcase

  return (
    <section id="templates" className={cn("bg-surface-primary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-12 text-center">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary">{heading}</h2>
          <p className="mt-3 max-w-xl font-body text-body text-text-secondary">{subheading}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Button variant="secondary" size="lg" asChild>
            <Link href={cta.href}>{cta.label}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
