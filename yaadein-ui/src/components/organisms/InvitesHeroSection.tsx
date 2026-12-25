"use client"

import * as React from "react"
import Link from "next/link"
import { motion, type Variants } from "framer-motion"
import { Button } from "@/components/atoms/Button"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { MotifBackground } from "@/components/atoms/MotifBackground"
import { cn } from "@/lib/utils"
import { landingContent } from "@/content/landing.content"
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata"

export interface InvitesHeroSectionProps {
  className?: string
}

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
}

// Decorative card stack. Colours and names come from registry metadata only.
const stackSlots = [
  { id: "wedding-burgundy-wax-seal", rotate: "-6deg", x: -64, delay: 0.2 },
  { id: "birthday-pastel-confetti", rotate: "6deg", x: 64, delay: 0.4 },
  { id: "wedding-emerald-jharokha", rotate: "0deg", x: 0, delay: 0.6 },
] as const

const stackCards = stackSlots.flatMap((slot) => {
  const template = TEMPLATE_METADATA.find((t) => t.id === slot.id)
  return template ? [{ ...slot, template }] : []
})

export function InvitesHeroSection({ className }: InvitesHeroSectionProps) {
  const { sectionLabel, h1, subheading, ctaPrimary, ctaGhost, socialProof } = landingContent.hero

  return (
    <section className={cn("relative overflow-hidden bg-surface-primary py-16 lg:py-24", className)}>
      <MotifBackground variant="floral" className="opacity-[0.04]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left column */}
          <motion.div
            className="flex-1 flex flex-col gap-6 text-center lg:text-left"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants}>
              <SectionLabel text={sectionLabel} />
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-display text-hero font-semibold text-text-primary leading-tight"
            >
              {h1}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="font-body text-lg text-text-secondary max-w-md mx-auto lg:mx-0 leading-relaxed"
            >
              {subheading}
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Button variant="primary" size="lg" asChild>
                <Link href={ctaPrimary.href}>{ctaPrimary.label}</Link>
              </Button>
              <Button variant="ghost" size="lg" asChild>
                <Link href={ctaGhost.href}>{ctaGhost.label}</Link>
              </Button>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap justify-center lg:justify-start items-center gap-4 text-xs text-text-muted font-body"
            >
              {socialProof.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right column: stack of invitation cards */}
          <div
            className="relative hidden lg:flex flex-shrink-0 w-[420px] h-[460px] items-center justify-center"
            aria-hidden="true"
          >
            {stackCards.map(({ id, rotate, x, delay, template }, i) => (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.5, ease: "easeOut" }}
                className="absolute left-1/2 top-1/2"
                style={{ zIndex: 5 + i, marginLeft: -115 + x, marginTop: -180 }}
              >
                <div
                  className="flex h-[360px] w-[230px] flex-col items-center justify-center gap-3 rounded-card border p-6 text-center shadow-elevated"
                  style={{
                    transform: `rotate(${rotate})`,
                    backgroundColor: template.palette.bg,
                    borderColor: template.palette.accent,
                    color: template.palette.text,
                  }}
                >
                  <span
                    className="h-px w-12"
                    style={{ backgroundColor: template.palette.accent }}
                  />
                  <p
                    className="text-2xl leading-tight"
                    style={{ fontFamily: `"${template.fonts.display}", serif` }}
                  >
                    {template.name}
                  </p>
                  <p className="font-body text-xs" style={{ color: template.palette.muted }}>
                    {template.badge ?? template.category}
                  </p>
                  <span
                    className="h-px w-12"
                    style={{ backgroundColor: template.palette.accent }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
