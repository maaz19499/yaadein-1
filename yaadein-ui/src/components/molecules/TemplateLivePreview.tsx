"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { cn } from "@/lib/utils"
import { buildThemeData } from "@/assets/templates/core/sampleData"
import type { EventCategory } from "@/assets/templates/core/types"
import { TEMPLATE_LOADERS } from "@/assets/templates/registry/loaders"

// Client-only renderer (React.lazy + browser APIs). Nothing is shown while it loads,
// so the palette fallback underneath stays visible.
const DynamicTemplateRenderer = dynamic(
  () =>
    import("@/assets/templates/engine/DynamicTemplateRenderer").then(
      (mod) => mod.DynamicTemplateRenderer
    ),
  { ssr: false, loading: () => null }
)

// The template is laid out at a phone size, then scaled down to the card width.
const FRAME_WIDTH = 390
const FRAME_HEIGHT = 520 // 3:4, matches the card's aspect ratio

export interface TemplateLivePreviewProps {
  templateId: string
  category: EventCategory
  backgroundColor: string
  /** Fallback shown until the live preview is ready (the palette face). */
  children: React.ReactNode
  className?: string
}

export function TemplateLivePreview({
  templateId,
  category,
  backgroundColor,
  children,
  className,
}: TemplateLivePreviewProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0)
  const [inView, setInView] = React.useState(false)
  const [loadedId, setLoadedId] = React.useState<string | null>(null)

  React.useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const resizeObserver = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / FRAME_WIDTH)
    })
    // Mount the live render only near the viewport, and drop it again when far away,
    // so the catalog never keeps all templates alive at once.
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "300px 0px" }
    )
    resizeObserver.observe(el)
    intersectionObserver.observe(el)

    return () => {
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
    }
  }, [])

  // Fetch the template chunk first, so the renderer's own loading skeleton never flashes.
  React.useEffect(() => {
    if (!inView || loadedId === templateId) return
    const loader = TEMPLATE_LOADERS[templateId]
    if (!loader) return

    let cancelled = false
    loader()
      .then(() => {
        if (!cancelled) setLoadedId(templateId)
      })
      .catch(() => {
        // Keep the palette fallback if the template fails to load.
      })
    return () => {
      cancelled = true
    }
  }, [inView, loadedId, templateId])

  const showLive = inView && loadedId === templateId && scale > 0
  const data = React.useMemo(() => buildThemeData(category, templateId), [category, templateId])

  return (
    <div
      ref={containerRef}
      className={cn("relative aspect-[3/4] w-full overflow-hidden", className)}
      style={{ backgroundColor }}
    >
      {children}

      {showLive && (
        // inert + pointer-events-none: the card link stays the only interactive element.
        // transform + contain give the template's fixed overlays a containing block.
        <div
          aria-hidden="true"
          inert
          className="pointer-events-none absolute left-0 top-0 overflow-hidden bg-white"
          style={{
            width: FRAME_WIDTH,
            height: FRAME_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            contain: "layout paint",
          }}
        >
          <DynamicTemplateRenderer
            templateId={templateId}
            data={data}
            mode="preview"
            viewportMode="mobile"
          />
        </div>
      )}
    </div>
  )
}
