import * as React from "react"
import { LayoutTemplate, PenLine, CreditCard, Share2 } from "lucide-react"
import { Card, CardContent } from "@/components/atoms/Card"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { cn } from "@/lib/utils"
import { landingContent } from "@/content/landing.content"

export interface InvitesHowItWorksSectionProps {
  className?: string
}

const iconMap = {
  LayoutTemplate: LayoutTemplate,
  PenLine: PenLine,
  CreditCard: CreditCard,
  Share2: Share2,
} as const

export function InvitesHowItWorksSection({ className }: InvitesHowItWorksSectionProps) {
  const { sectionLabel, heading, steps } = landingContent.howItWorks

  return (
    <section
      id="how-it-works"
      className={cn("bg-surface-secondary py-16 lg:py-24", className)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-12">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary text-center">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => {
            const Icon = iconMap[step.icon]
            return (
              <Card key={step.title} variant="elevated">
                <CardContent className="p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary-subtle">
                      <Icon className="h-6 w-6 text-brand-primary" />
                    </div>
                    <span className="font-body text-caption font-bold uppercase tracking-widest text-text-muted">
                      Step {index + 1}
                    </span>
                  </div>
                  <h3 className="font-body font-bold text-h3 text-text-primary">{step.title}</h3>
                  <p className="font-body text-body text-text-secondary">{step.body}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
