import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/atoms/Badge"
import { Card } from "@/components/atoms/Card"
import { TemplateLivePreview } from "@/components/molecules/TemplateLivePreview"
import { cn } from "@/lib/utils"
import type { TemplateMetadata } from "@/assets/templates/core/types"

export interface TemplateCardProps {
  template: TemplateMetadata
  /** Render the real invitation as the thumbnail. The palette face shows while it loads. */
  livePreview?: boolean
  className?: string
}

interface PaletteFaceProps {
  template: TemplateMetadata
  /** Fill the parent (live preview slot) instead of using a fixed height. */
  fill?: boolean
}

function PaletteFace({ template, fill = false }: PaletteFaceProps) {
  const { name, palette, fonts } = template

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-4 text-center",
        fill ? "absolute inset-0" : "relative h-40"
      )}
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      <span className="h-px w-10" style={{ backgroundColor: palette.accent }} />
      <p className="text-xl leading-tight" style={{ fontFamily: `"${fonts.display}", serif` }}>
        {name}
      </p>
      <span className="h-px w-10" style={{ backgroundColor: palette.accent }} />
      <div className="absolute bottom-3 left-3 flex gap-1.5" aria-hidden="true">
        {[palette.bg, palette.surface, palette.accent, palette.text].map((color, i) => (
          <span
            key={i}
            className="h-4 w-4 rounded-full border border-black/10"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  )
}

export function TemplateCard({ template, livePreview = false, className }: TemplateCardProps) {
  const { id, name, category, tagline, badge, palette } = template

  // The live preview renders the template's own links (maps, WhatsApp, ...), and an <a> cannot
  // contain another <a>. So the card is a plain container, and the title link is stretched over it.
  return (
    <div className={cn("group relative block h-full", className)}>
      <Card variant="interactive" className="relative h-full overflow-hidden">
        {livePreview ? (
          <TemplateLivePreview templateId={id} category={category} backgroundColor={palette.bg}>
            <PaletteFace template={template} fill />
          </TemplateLivePreview>
        ) : (
          <PaletteFace template={template} />
        )}

        <div className="flex flex-col gap-2 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default" className="capitalize">{category}</Badge>
            {badge && <Badge variant="premium">{badge}</Badge>}
          </div>
          <h3 className="font-body font-bold text-text-primary group-hover:text-brand-primary transition-colors">
            <Link
              href={`/invites/${id}`}
              className="focus-visible:outline-none after:absolute after:inset-0 after:z-10 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-brand-primary"
            >
              {name}
              <span className="sr-only">, {category} invitation</span>
            </Link>
          </h3>
          <p className="font-body text-sm text-text-secondary line-clamp-2">{tagline}</p>
        </div>
      </Card>
    </div>
  )
}
