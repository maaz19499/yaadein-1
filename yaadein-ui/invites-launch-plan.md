# Yaadein Invites Launch: Home Page and Site Structure Plan

Last updated: 2026-12-25. Status legend: `[ ] pending`, `[-] in progress`, `[x] done`.

## 1. Overview

**Goal:** Reposition Yaadein from a QR photo-sharing app into a two-product platform. Invites launches first, and QR Share follows in phase 2. This plan covers the public-facing structure: home page, navigation, footer and the `/invites` section. The invitation product itself (templates cleanup, editor, backend, payments, languages) is already planned in [`digital-invitations-plan.md`](digital-invitations-plan.md) (Parts A to D). This plan does not repeat it. It sequences the work around it.

### Decisions (confirmed with the user, 2026-12-25)

| Topic | Decision |
|---|---|
| Strategy | Hybrid. The home page leads with Invites. QR Share is a secondary card. |
| QR on the home page | Secondary card labelled "Coming soon" with a notify-me button. No link into the QR product flow. |
| Notify-me | No backend. The button opens a `wa.me` link with the prefilled text "Notify me about QR sharing". |
| Existing QR routes | `/pricing`, `/dashboard/create-event`, `/e/[slug]`, `/e/[slug]/gallery` stay working and untouched. Only the home page, navbar and footer change. `/pricing` remains QR pricing for now. |
| Old QR home sections | `HowItWorksSection`, `FeatureSection`, `TestimonialsSection` are unmounted from the home page but stay in the repo for the phase 2 `/qrshare` landing. |
| Invite URLs | `/invites` is the landing and catalog. `/invites/[templateId]` is the public preview. `/templates` redirects to `/invites`. Public invites stay at `/i/[slug]`. The editor stays at `/dashboard/invitations`. |
| Invite price | Flat ₹1499 (149900 paise), the same for every template. No `invitation_templates` table. Templates stay in React code. The two diagram PNGs at the repo root are superseded on both points. `digital-invitations-plan.md` was updated from ₹499 to ₹1499. |
| Release order | Ship the home page and a preview-only `/invites` first. The "Customize" button shows a "Launching soon" state until `digital-invitations-plan.md` Parts A to C are done. Then it is switched on. |

### Out of scope

- The `/qrshare` landing page and QR pricing changes (phase 2).
- A waitlist backend.
- Any change to the QR product routes and components.
- Subdomain invites (`name.yaadein.online`).

### What exists today (verified in code)

- Home page: [`src/app/page.tsx`](src/app/page.tsx) composes `Navbar`, `HeroSection`, `HowItWorksSection`, `FeatureSection`, `TestimonialsSection`, `Footer`. All copy lives in [`src/content/landing.content.ts`](src/content/landing.content.ts).
- [`Navbar.tsx`](src/components/organisms/Navbar.tsx) takes its links and CTA from `landingContent.nav`. The CTA is hard-coded to `/dashboard/create-event` in both the desktop and mobile variants.
- [`Footer.tsx`](src/components/organisms/Footer.tsx) renders every link with `href="#"` and hard-codes the tagline "QR-based photo sharing for Indian celebrations."
- Existing bugs on the current home page: the hero CTA is `href="dashboard/create-event"` (relative), the nav "Pricing" link is `pricing` (relative), and `/demo` has no page.
- Template system: 22 templates (13 wedding, 9 birthday), `DynamicTemplateRenderer` takes `templateId` and a `mode` of `live`, `preview` or `edit`, and metadata (id, name, category, tagline, palette, fonts, badge) is in `registry/metadata.ts`. See [`src/assets/templates/README.md`](src/assets/templates/README.md).
- `/templates` is a demo studio: [`src/app/templates/page.tsx`](src/app/templates/page.tsx) only renders `TemplateStudio` with a toast on publish.
- There is no `/invites`, `/i/[slug]` or `/dashboard/invitations` route yet, and no invitation backend.

### Target structure

| Route | Purpose | Phase |
|---|---|---|
| `/` | Invites-led home page, with the QR Share "Coming soon" card | Now |
| `/invites` | Invites landing, template catalog and invite pricing | Now |
| `/invites/[templateId]` | Template preview, with a "Customize" button | Now (button disabled), then enabled |
| `/templates` | Redirects to `/invites` | Now |
| `/dashboard/invitations`, `/i/[slug]` | Editor and public invite | Per `digital-invitations-plan.md` Part C |
| `/qrshare` | QR marketing landing, reusing the old home sections | Phase 2 |
| `/pricing`, `/e/*`, `/dashboard/create-event` | Existing QR product | Unchanged |

---

## 2. Sub-tasks

Each sub-task is independent and reviewable on its own.

**Validation policy (confirmed 2026-12-25):** Do not run tests, typecheck or build after every sub-task. Run them once, at the end of all tasks (H6): `pnpm.cmd test` (vitest run), `pnpm.cmd exec tsc --noEmit` (there is no `typecheck` script in `package.json`), `pnpm.cmd exec eslint src`, and `pnpm.cmd build`. Because errors are only caught at the end, keep each sub-task small, and fix anything H6 reports before calling the work done. Note: Vitest does not typecheck, so a passing test run does not replace `tsc`.

**Heavy tasks (flagged for the user):**
- **H2 (new home page):** the largest UI task. Five new sections, new copy, metadata and an env var. Likely to be split into smaller steps during implementation.
- **H4 (`/invites/[templateId]` preview):** the riskiest task. It wires the lazy template renderer and per-template sample data into a route, and `generateStaticParams` may not work with the client-only renderer.
- **H6 `pnpm build`:** the slowest check. It is a full Next.js build, and it will pre-render the 22 template preview pages if H4 adds `generateStaticParams`.
- **Later, in `digital-invitations-plan.md`:** A2b-4 (rewrite of the 1,260-line `CinematicStoryComposer.tsx`), A5 (rework of the 1,300-line `TemplateStudio`), B4b (image upload pipeline) and B5 (payment generalisation) are the heavy ones.

### H1. Landing content, navbar and footer
- **Intent:** Move the site-wide chrome from "QR product" to "Invites first", since it appears on every page.
- **Expected outcomes:**
  - `landing.content.ts` holds the new copy (nav, invites hero, how it works, showcase heading, pricing teaser, QR card, footer). The old QR copy is kept under a clearly named key for phase 2.
  - Navbar: links are "How it works" (`/#how-it-works`), "Templates" (`/invites#catalog`), and "Pricing" (`/invites#pricing`). The CTA is "Browse Invitations →" and points to `/invites`, in both the desktop and mobile variants. No relative links remain.
  - Footer: tagline and brand blurb describe invitations. Columns drop QR links. Links point to real routes instead of `#`. Entries that have no page yet are removed rather than left dead.
- **Todo:**
  1. Restructure `landingContent` and update the types as needed (it is `as const`).
  2. Update `Navbar.tsx` to read the CTA href from content instead of the hard-coded path.
  3. Update `Footer.tsx` (brand blurb from content, real hrefs).
  4. Check that nothing else imports the keys being renamed (`HeroSection`, `HowItWorksSection`, `FeatureSection`, `TestimonialsSection`, `Footer`, `Navbar` import `landingContent`).
- **Relevant context:** `src/content/landing.content.ts`, `src/components/organisms/Navbar.tsx`, `src/components/organisms/Footer.tsx`.
- **Status:** [ ] pending

### H2. New home page
- **Intent:** Make the home page sell Invites and tell visitors QR Share is next.
- **Expected outcomes:**
  - `src/app/page.tsx` mounts: a new invites hero, a "how it works" section for invites (pick a template, edit your text, pay once, share a link), a template showcase strip (a few templates from the registry, linking to `/invites/[templateId]`), a pricing teaser (flat ₹1499, live until 180 days after the event), the QR Share "Coming soon" card, and the footer.
  - The QR card has a notify-me button that opens `wa.me` with the prefilled message "Notify me about QR sharing". It reuses `buildWhatsAppLink` from `src/assets/templates/core/links.ts` if that suits, and reads the Yaadein WhatsApp number from an env var.
  - Page metadata (title, description, keywords, Open Graph) describes digital invitations instead of wedding photo QR sharing.
  - The old QR sections are no longer imported by the home page, but their files are untouched.
- **Todo:**
  1. Build the new hero (reuse `SectionLabel`, `Button`, `MotifBackground` and the framer-motion variants pattern from the current `HeroSection`). Decide whether to rework `HeroSection.tsx` or add `InvitesHeroSection.tsx` next to it. Adding a new file keeps the QR hero intact for `/qrshare`.
  2. Build the invites how-it-works, showcase, pricing teaser and QR card sections as organisms, following the existing atomic layout and naming (`PascalCase`, `{Name}Props`).
  3. For the showcase, import only registry metadata (not template components) to keep the home bundle small, as the templates README requires.
  4. Add the WhatsApp number env var (name to be agreed, see open items) to `.env.example`.
  5. Update `page.tsx` composition and metadata.
- **Relevant context:** `src/app/page.tsx`, `src/components/organisms/HeroSection.tsx` and sibling sections, `src/assets/templates/registry/metadata.ts`, `src/assets/templates/core/links.ts`, `src/styles/tokens.css`.
- **Status:** [ ] pending (depends on H1)

### H3. `/invites` landing and catalog
- **Intent:** Give the invite product its own home with a browsable template catalog and the price.
- **Expected outcomes:**
  - `src/app/invites/page.tsx` (server component with metadata) shows an intro, a category filter (wedding, birthday), a grid of template cards (name, tagline, badge, palette swatch, a preview image or a live thumbnail), and a `#pricing` section (flat ₹1499, what is included, how long it stays live, how it works).
  - Each card links to `/invites/[templateId]`.
  - The catalog reads only `registry/metadata.ts`, so no template component code loads on this page.
- **Todo:**
  1. Create the route, the catalog organism and a `TemplateCard` molecule.
  2. Decide how card thumbnails are made (open item 2).
  3. Reuse the category metadata from `core/fonts.ts` (`CATEGORY_LIST`) for the filter.
  4. Add the pricing and FAQ copy to `landing.content.ts` or a new `invites.content.ts`, following the existing content-file convention.
- **Relevant context:** `src/assets/templates/registry/metadata.ts`, `src/assets/templates/core/fonts.ts`, `src/components/molecules/PlanCard.tsx` and `PricingTabs.tsx` (as layout references only), `src/app/pricing/page.tsx`.
- **Status:** [ ] pending (depends on H1)

### H4. `/invites/[templateId]` preview with a gated "Customize" button
- **Intent:** Let anyone preview a template. Show the call to action, but keep it disabled until the editor and payment exist.
- **Expected outcomes:**
  - `src/app/invites/[templateId]/page.tsx` validates the id against the registry (`notFound()` otherwise), sets per-template metadata, and renders the template through `DynamicTemplateRenderer` in `preview` mode with sample data. A mobile and desktop viewport toggle is available (the renderer already has `viewportMode`).
  - A "Customize" button is shown. While the feature is off it displays "Launching soon" and cannot be used. A single flag (for example `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED`) turns it on. When on, it sends logged-out users to `/login?next=...` and logged-in users to `/dashboard/invitations/new?template=<id>`, per `digital-invitations-plan.md` C2.
  - Stock Unsplash sample images appear in the preview only, never in live mode, as `digital-invitations-plan.md` requires.
- **Todo:**
  1. Create the route and a client component for the preview with the viewport toggle.
  2. Find how to get sample data per template (`DEFAULT_INVITE_DATA` in `core/defaults.ts` and `TEMPLATE_SAMPLE_OVERRIDES` in `core/themeSamples.ts`) and pass it in.
  3. Add the feature flag and the disabled state.
  4. Check `generateStaticParams` against the registry to pre-render the 22 preview pages, if it works with the client-only renderer.
- **Relevant context:** `src/assets/templates/engine/DynamicTemplateRenderer.tsx`, `src/assets/templates/core/defaults.ts`, `src/assets/templates/core/themeSamples.ts`, `src/assets/templates/registry/*`, `src/app/e/[slug]/page.tsx` (public dynamic route pattern).
- **Status:** [ ] pending (depends on H3)

### H5. Redirect `/templates` and retire the demo page
- **Intent:** Stop exposing the unfinished studio publicly and keep old links alive.
- **Expected outcomes:** `/templates` permanently redirects to `/invites`. The page that mounts `TemplateStudio` is removed or replaced by the redirect. `TemplateStudio` itself stays, because `digital-invitations-plan.md` A5 reworks it into the editor.
- **Todo:**
  1. Replace `src/app/templates/page.tsx` with a redirect (or add a redirect in `next.config`).
  2. Make sure nothing else links to `/templates`.
- **Relevant context:** `src/app/templates/page.tsx`, `next.config.*`.
- **Status:** [ ] pending (depends on H3)

### H6. Verify the release and keep phase 2 ready
- **Intent:** Confirm that the new front door works and that the QR product is untouched.
- **Expected outcomes:**
  - `pnpm.cmd test`, `pnpm.cmd exec tsc --noEmit`, `pnpm.cmd exec eslint src` and `pnpm.cmd build` all pass. This is the first and only point where they are run for H1 to H5, so fix every failure found here.
  - Manual check of: `/`, `/invites`, `/invites/<id>` for both categories and for a bad id, `/templates` redirect, mobile menu, and the notify-me link.
  - Manual check that `/pricing`, `/dashboard/create-event`, `/e/<existing-slug>` and the gallery still work.
  - The unmounted QR sections still compile, and their content is kept for `/qrshare`.
  - `digital-invitations-plan.md` C2 is updated to say the catalog lives at `/invites` (it currently says `/templates`).
- **Todo:** Run the checks above and record results here.
- **Status:** [ ] pending (depends on H1 to H5)

### H7. Switch on "Customize" (later)
- **Intent:** Open the invite flow to customers once the product exists.
- **Expected outcomes:** The flag is turned on after `digital-invitations-plan.md` Parts A to C pass their checks (editor at `/dashboard/invitations`, order and payment, public `/i/[slug]`). The home page copy no longer says "Launching soon".
- **Status:** [ ] blocked on `digital-invitations-plan.md` Parts A to C

---

## 3. Order of work

1. H1, H2, H3, H4, H5, H6: front door, preview-only. This can ship independently.
2. `digital-invitations-plan.md` Parts A to D, in the order given in its section 3.
3. H7: enable "Customize".
4. Phase 2: `/qrshare` landing, using the saved QR sections and QR copy. Revisit `/pricing`.

H1 to H6 only touch the UI. They do not depend on the backend work in Part B.

## 4. Open items

1. **Yaadein WhatsApp number** for the notify-me link: which number, and what should the env var be called? Check whether one already exists in the repo or API config. I did not look.
2. **Catalog thumbnails:** render a small live preview of each template, or use static preview images? A live render loads template chunks on the catalog page. Static images need to be produced, 22 of them.
3. **Feature flag name** and where it is set (build-time `NEXT_PUBLIC_*` means a redeploy to switch it on).
4. **Home page imagery:** the current hero uses Unsplash wedding photos with a QR phone mockup. The new hero needs its own visual (for example a phone showing an invite template). Decide who supplies it.
5. **Testimonials and the "10,000+ events" social proof** are QR-specific claims. The new home page drops them. Say if you want any invite-related social proof there instead.
6. **`/pricing` mismatch:** it will remain QR pricing and is not linked from the new home page, navbar or footer, as decided. Anyone with the old link still sees QR plans.
7. **Template count:** `digital-invitations-plan.md` says 22 in one place and 20 in the A1 and D4 steps. The home page copy should use the registry count and not a hard-coded number.
