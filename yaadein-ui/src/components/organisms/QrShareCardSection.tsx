import * as React from "react"
import { Badge } from "@/components/atoms/Badge"
import { Button } from "@/components/atoms/Button"
import { Card, CardContent } from "@/components/atoms/Card"
import { cn } from "@/lib/utils"
import { landingContent } from "@/content/landing.content"
import { buildWhatsAppLink } from "@/assets/templates/core/links"

export interface QrShareCardSectionProps {
  className?: string
}

export function QrShareCardSection({ className }: QrShareCardSectionProps) {
  const { badge, heading, body, cta, notifyMessage } = landingContent.qrCard
  // Inlined at build time. Null when the variable is missing or not a plausible number.
  const notifyHref = buildWhatsAppLink(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, notifyMessage)

  return (
    <section className={cn("bg-surface-primary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Card variant="flat">
          <CardContent className="p-8 flex flex-col items-center gap-4 text-center">
            <Badge variant="elite">{badge}</Badge>
            <h2 className="font-display text-h2 font-semibold text-text-primary">{heading}</h2>
            <p className="font-body text-body text-text-secondary max-w-md">{body}</p>
            {notifyHref ? (
              <Button variant="whatsapp" size="lg" asChild>
                <a href={notifyHref} target="_blank" rel="noopener noreferrer">
                  {cta}
                </a>
              </Button>
            ) : (
              <Button variant="secondary" size="lg" disabled>
                Notify me (unavailable)
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
