"use client"

import * as React from "react"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { TemplateCard } from "@/components/molecules/TemplateCard"
import { cn } from "@/lib/utils"
import { invitesContent } from "@/content/invites.content"
import { CATEGORY_LIST } from "@/assets/templates/core/fonts"
import type { EventCategory } from "@/assets/templates/core/types"
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata"

export interface InvitesCatalogSectionProps {
  className?: string
}

type CategoryFilter = "all" | EventCategory

export function InvitesCatalogSection({ className }: InvitesCatalogSectionProps) {
  const { sectionLabel, heading, filterLabel, allLabel, empty } = invitesContent.catalog
  const [filter, setFilter] = React.useState<CategoryFilter>("all")

  const options = [
    { id: "all" as CategoryFilter, label: allLabel as string, count: TEMPLATE_METADATA.length },
    ...CATEGORY_LIST.map((category) => ({
      id: category.id as CategoryFilter,
      label: category.label as string,
      count: TEMPLATE_METADATA.filter((t) => t.category === category.id).length,
    })),
  ]

  const visible =
    filter === "all" ? TEMPLATE_METADATA : TEMPLATE_METADATA.filter((t) => t.category === filter)

  return (
    <section id="catalog" className={cn("scroll-mt-20 bg-surface-primary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-10 text-center">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary">{heading}</h2>
        </div>

        <div
          role="group"
          aria-label={filterLabel}
          className="mb-10 flex flex-wrap items-center justify-center gap-2"
        >
          {options.map((option) => {
            const active = filter === option.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.id)}
                className={cn(
                  "h-10 rounded-card border-[1.5px] px-4 font-body text-sm font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                  active
                    ? "border-brand-primary bg-brand-primary text-text-inverse"
                    : "border-brand-primary bg-surface-primary text-brand-primary hover:bg-brand-primary-subtle"
                )}
              >
                {option.label} ({option.count})
              </button>
            )
          })}
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((template) => (
              <TemplateCard key={template.id} template={template} livePreview />
            ))}
          </div>
        ) : (
          <p className="text-center font-body text-body text-text-secondary">{empty}</p>
        )}
      </div>
    </section>
  )
}
