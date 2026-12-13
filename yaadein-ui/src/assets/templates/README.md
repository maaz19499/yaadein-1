# Yaadein Digital Invite Templates (`src/assets/templates`)

Scalable, code-split React 19 + Next.js 16 invitation suite organized under `src/assets/templates/`.

## Architecture & Performance
- **Zero Impact on Existing Bundle:** Metadata (`registry/metadata.ts`) is completely decoupled from template React components (`categories/*`). Only the currently active template chunk is downloaded on demand via `DynamicTemplateRenderer` (`React.lazy` + `Suspense` + module cache).
- **On-Demand Fonts & Scoped CSS:** `TemplateFontLoader` injects Google Fonts only when a template or the Studio mounts, and `styles/templates.css` defines scoped utility classes without overriding `src/app/globals.css`.
- **Event Adapter:** `mapYaadeinEventToInviteData(event)` in `core/defaults.ts` maps existing `Event` records (`@/types/api/events.types`) into editable `InviteData`.

## Structure
- `core/` — `InviteData` schema, event presets, `mapYaadeinEventToInviteData`, category metadata
- `engine/` — `DynamicTemplateRenderer`, `RevealOverlay`, `InteractiveRsvp`, `YaadeinGalleryBridge`, `CountdownTimer`, `AudioPlayerPill`, `Motifs`, `LuxuryInviteComposer`
- `categories/` — 40 code-splittable templates (`5` each across `wedding`, `engagement`, `birthday`, `graduation`, `corporate`, `anniversary`, `baby-shower`, `other`)
- `registry/` — Lightweight metadata array (`metadata.ts`) and dynamic `import()` loader map (`loaders.ts`)
- `studio/` — `TemplateStudio` interactive live editor & previewer (mounted on `/templates`)

## Adding a New Template (2 Steps)
1. Create `src/assets/templates/categories/<category>/<TemplateName>.tsx` with `export default`.
2. Register its metadata in `registry/metadata.ts` and its lazy `import()` in `registry/loaders.ts`.
