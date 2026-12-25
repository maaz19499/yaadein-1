import * as React from "react"
import { Check } from "lucide-react"
import { Card, CardContent } from "@/components/atoms/Card"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { cn } from "@/lib/utils"
import { invitesContent } from "@/content/invites.content"
import { landingContent } from "@/content/landing.content"

export interface InvitesPricingSectionProps {
  className?: string
}

export function InvitesPricingSection({ className }: InvitesPricingSectionProps) {
  const {
    sectionLabel,
    heading,
    price,
    priceNote,
    liveUntil,
    includedHeading,
    included,
    howItWorksHeading,
  } = invitesContent.pricing
  const { steps } = landingContent.howItWorks

  return (
    <section id="pricing" className={cn("scroll-mt-20 bg-surface-secondary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-10 text-center">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary">{heading}</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card variant="elevated">
            <CardContent className="flex flex-col gap-4 p-8">
              <div className="text-center">
                <p className="font-display text-hero font-semibold leading-none text-brand-primary">
                  {price}
                </p>
                <p className="mt-2 font-body text-sm text-text-muted">{priceNote}</p>
              </div>
              <p className="text-center font-body text-body text-text-secondary">{liveUntil}</p>
              <h3 className="mt-2 font-body text-h3 font-bold text-text-primary">
                {includedHeading}
              </h3>
              <ul className="flex flex-col gap-2">
                {included.map((item) => (
                  <li key={item} className="flex items-start gap-2 font-body text-body text-text-secondary">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardContent className="flex flex-col gap-4 p-8">
              <h3 className="font-body text-h3 font-bold text-text-primary">{howItWorksHeading}</h3>
              <ol className="flex flex-col gap-4">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary-subtle font-body text-sm font-bold text-brand-primary">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-body font-bold text-text-primary">{step.title}</p>
                      <p className="font-body text-sm text-text-secondary">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
