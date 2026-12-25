import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/atoms/Button"
import { Card, CardContent } from "@/components/atoms/Card"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { cn } from "@/lib/utils"
import { landingContent } from "@/content/landing.content"

export interface PricingTeaserSectionProps {
  className?: string
}

export function PricingTeaserSection({ className }: PricingTeaserSectionProps) {
  const { sectionLabel, heading, price, priceNote, body, cta } = landingContent.pricing

  return (
    <section className={cn("bg-surface-secondary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-10 text-center">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary">{heading}</h2>
        </div>

        <Card variant="elevated">
          <CardContent className="p-8 flex flex-col items-center gap-4 text-center">
            <p className="font-display text-hero font-semibold text-brand-primary leading-none">
              {price}
            </p>
            <p className="font-body text-sm text-text-muted">{priceNote}</p>
            <p className="font-body text-body text-text-secondary max-w-md">{body}</p>
            <Button variant="primary" size="lg" asChild>
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
