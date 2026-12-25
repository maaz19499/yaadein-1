import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/atoms/Button"
import { MotifBackground } from "@/components/atoms/MotifBackground"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { cn } from "@/lib/utils"
import { invitesContent } from "@/content/invites.content"

export interface InvitesIntroSectionProps {
  className?: string
}

export function InvitesIntroSection({ className }: InvitesIntroSectionProps) {
  const { sectionLabel, heading, subheading } = invitesContent.intro

  return (
    <section className={cn("relative overflow-hidden bg-surface-primary py-16 lg:py-20", className)}>
      <MotifBackground variant="floral" className="opacity-[0.04]" />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 text-center sm:px-6 lg:px-8">
        <SectionLabel text={sectionLabel} />
        <h1 className="font-display text-hero font-semibold leading-tight text-text-primary">
          {heading}
        </h1>
        <p className="max-w-xl font-body text-lg leading-relaxed text-text-secondary">
          {subheading}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="primary" size="lg" asChild>
            <Link href="#catalog">Browse templates</Link>
          </Button>
          <Button variant="ghost" size="lg" asChild>
            <Link href="#pricing">See pricing</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
