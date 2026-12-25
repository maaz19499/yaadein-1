"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Monitor, Smartphone } from "lucide-react"
import { Spinner } from "@/components/atoms/Spinner"
import { cn } from "@/lib/utils"
import type { InviteData } from "@/assets/templates/core/types"

// The renderer is client-only (React.lazy + browser APIs), so it is never server-rendered.
// This also keeps generateStaticParams on the page safe.
const DynamicTemplateRenderer = dynamic(
  () =>
    import("@/assets/templates/engine/DynamicTemplateRenderer").then(
      (mod) => mod.DynamicTemplateRenderer
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center">
        <Spinner size="lg" />
      </div>
    ),
  }
)

export interface InvitePreviewClientProps {
  templateId: string
  data: InviteData
  className?: string
}

type Viewport = "mobile" | "desktop"

const VIEWPORT_OPTIONS = [
  { id: "mobile", label: "Mobile", Icon: Smartphone },
  { id: "desktop", label: "Desktop", Icon: Monitor },
] as const

export function InvitePreviewClient({ templateId, data, className }: InvitePreviewClientProps) {
  const [viewport, setViewport] = React.useState<Viewport>("mobile")

  return (
    <div className={cn("flex flex-col items-center gap-6", className)}>
      <div
        role="group"
        aria-label="Preview size"
        className="inline-flex gap-1 rounded-card border border-border bg-surface-primary p-1"
      >
        {VIEWPORT_OPTIONS.map(({ id, label, Icon }) => {
          const active = viewport === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setViewport(id)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-card px-3 font-body text-sm font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                active
                  ? "bg-brand-primary text-text-inverse"
                  : "text-brand-primary hover:bg-brand-primary-subtle"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          )
        })}
      </div>

      {/* transform + contain create a containing block for the template's fixed overlays (same as TemplateStudio) */}
      <div
        style={{ transform: "translate3d(0, 0, 0)", contain: "layout paint" }}
        className={cn(
          "relative overflow-hidden bg-white shadow-card transition-all duration-300",
          viewport === "mobile"
            ? "h-[740px] w-[390px] max-w-full rounded-[38px] border-[8px] border-text-primary"
            : "h-[740px] w-full rounded-card border border-border"
        )}
      >
        <div className="h-full w-full overflow-y-auto">
          <DynamicTemplateRenderer
            key={templateId}
            templateId={templateId}
            data={data}
            mode="preview"
            viewportMode={viewport}
          />
        </div>
      </div>
    </div>
  )
}
