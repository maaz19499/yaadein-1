import * as React from "react"
import { ChevronDown } from "lucide-react"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { cn } from "@/lib/utils"
import { invitesContent } from "@/content/invites.content"

export interface InvitesFaqSectionProps {
  className?: string
}

export function InvitesFaqSection({ className }: InvitesFaqSectionProps) {
  const { sectionLabel, heading, items } = invitesContent.faq

  return (
    <section className={cn("bg-surface-primary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-10 text-center">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary">{heading}</h2>
        </div>

        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-card border border-border bg-surface-primary px-5 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-body font-bold text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-text-muted transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 font-body text-body text-text-secondary">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
