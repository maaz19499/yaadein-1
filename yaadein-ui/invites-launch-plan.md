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
| Release order | Ship the home page and `/invites` first. **Changed 2026-12-25 (user):** the "Customize" button is ON by default, controlled by `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED` (only the exact string `false` turns it off, and then it shows a disabled "Launching soon"). Until `digital-invitations-plan.md` Part C ships `/dashboard/invitations/new`, the enabled button leads to a 404. Set the flag to `false` in any deployment that should not show it yet. |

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
| `/invites/[templateId]` | Template preview, with a "Customize" button | Now (button on by default, 404 target until Part C, can be turned off with the flag) |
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
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `landing.content.ts`: top-level keys are now `nav`, `hero`, `howItWorks`, `showcase`, `pricing`, `qrCard`, `footer` (invites copy), plus `qrShare` holding the old QR copy (`hero`, `howItWorks`, `features`, `testimonials`).
    - Links in `nav`, `hero`, `showcase`, `pricing` and `footer` are objects `{ label, href }`. The `cta` fields in `nav`, `hero.ctaPrimary`, `hero.ctaGhost`, `showcase.cta` and `pricing.cta` are also `{ label, href }`.
    - The new `howItWorks.steps` use lucide icon names `LayoutTemplate`, `PenLine`, `CreditCard`, `Share2` (with `as const`). H2 needs an icon map for them.
    - `qrCard` has `badge`, `heading`, `body`, `cta` and `notifyMessage` ("Notify me about QR sharing"). The WhatsApp number is not in content, since it comes from an env var (open item 1).
    - `pricing.price` is the string "₹1499". It is not derived from a constant, so it must be changed by hand if the price changes.
    - `footer` has `blurb`, `tagline` and two columns (Invitations: `/invites`, `/#how-it-works`, `/invites#pricing`; Account: `/login`, `/signup`, `/dashboard`). The QR, Use Cases, Photographers and Company columns were removed because no pages exist for them.
  - `Navbar.tsx`: links come from content, and the CTA href is read from `nav.cta.href` in both variants. Unused `logo` destructure removed.
  - `Footer.tsx`: blurb and link hrefs come from content, grid changed from 5 to 3 columns.
  - `HeroSection`, `HowItWorksSection`, `FeatureSection` and `TestimonialsSection` now read from `landingContent.qrShare.*` (one-line change each, behaviour unchanged). Their old bugs (relative `dashboard/create-event`, `/demo`) are untouched, as they are unmounted in H2.
  - Context for H2: the nav link `/#how-it-works` only works once the new invites how-it-works section on `/` has `id="how-it-works"` (the old `HowItWorksSection` has that id today). The `/invites#catalog` and `/invites#pricing` anchors need matching ids on `/invites` (H3). Until H3 exists, `/invites` links return 404.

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
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `src/app/page.tsx` now mounts `Navbar`, `InvitesHeroSection`, `InvitesHowItWorksSection`, `TemplateShowcaseSection`, `PricingTeaserSection`, `QrShareCardSection` and `Footer`. It no longer imports `HeroSection`, `HowItWorksSection`, `FeatureSection` or `TestimonialsSection` (files untouched). Metadata (title, description, keywords, Open Graph) now describes digital invitations.
  - New organisms in `src/components/organisms/`: `InvitesHeroSection.tsx` (client, framer-motion; right side is a decorative stack of three palette-based cards built from registry metadata, no QR mockup, no "10,000+ events"), `InvitesHowItWorksSection.tsx` (own icon map for `LayoutTemplate`, `PenLine`, `CreditCard`, `Share2`), `TemplateShowcaseSection.tsx`, `PricingTeaserSection.tsx`, `QrShareCardSection.tsx`.
  - New molecule `src/components/molecules/TemplateCard.tsx` (`TemplateCardProps { template: TemplateMetadata; className? }`). It shows a palette preview, category and badge, name and tagline, and links to `/invites/<id>`. **H3 can reuse it for the catalog grid.**
  - Section ids on `/`: `how-it-works` (matches the nav link `/#how-it-works`) and `templates`. The pricing teaser and QR card have no id.
  - Showcase imports only `TEMPLATE_METADATA` and shows 6 hand-picked ids (3 wedding, 3 birthday). Ids missing from the registry are skipped. No template count is shown, so nothing is hard-coded.
  - Links from the home page: `/invites`, `/invites#catalog`, `/#how-it-works` and `/invites/<templateId>`. These return 404 until H3 and H4. There are no links to `/pricing`, `/dashboard/create-event` or QR routes.
  - QR card: "Coming soon" badge plus a notify-me button using `buildWhatsAppLink(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, qrCard.notifyMessage)` (it fits as is: it prefixes 91 to bare 10-digit numbers and returns `null` for invalid numbers). When it returns `null` the button is rendered disabled with the label "Notify me (unavailable)". The value is inlined at build time, so changing it needs a rebuild.
  - Env var: `NEXT_PUBLIC_WHATSAPP_NUMBER` (resolves open item 1's naming). There was no `.env.example`, so `yaadein-ui/.env.example` was created with only this entry (`.gitignore` already allows it). The real number still has to be set in `.env.local` and in deployment.
  - `pricing.price` ("₹1499") and the 180-day copy are read from `landingContent.pricing`.

### H3. `/invites` landing and catalog
- **Intent:** Give the invite product its own home with a browsable template catalog and the price.
- **Expected outcomes:**
  - `src/app/invites/page.tsx` (server component with metadata) shows an intro, a category filter (wedding, birthday), a grid of template cards (name, tagline, badge, palette swatch, a preview image or a live thumbnail), and a `#pricing` section (flat ₹1499, what is included, how long it stays live, how it works).
  - Each card links to `/invites/[templateId]`.
  - The catalog reads only `registry/metadata.ts`, so no template component code loads on this page.
- **Todo:**
  1. Create the route, the catalog organism and a `TemplateCard` molecule.
  2. **Thumbnails decision (changed 2026-12-25, supersedes the static-image decision): live preview.** Each `/invites` card renders the real invitation (`DynamicTemplateRenderer`, `mode="preview"`, mobile viewport, sample data from `buildThemeData`) scaled down inside a 3:4 box (`TemplateLivePreview`). The palette face shows until the template chunk has loaded. A card mounts its live render only when it is near the viewport (IntersectionObserver, 300px margin) and unmounts it when it scrolls away, so the catalog never holds all 22 templates at once. The home showcase keeps the palette card. The `previewImage` field and the `public/assets/templates/previews/` TODO were dropped.
  3. Reuse the category metadata from `core/fonts.ts` (`CATEGORY_LIST`) for the filter.
  4. Add the pricing and FAQ copy to `landing.content.ts` or a new `invites.content.ts`, following the existing content-file convention.
- **Relevant context:** `src/assets/templates/registry/metadata.ts`, `src/assets/templates/core/fonts.ts`, `src/components/molecules/PlanCard.tsx` and `PricingTabs.tsx` (as layout references only), `src/app/pricing/page.tsx`.
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `src/app/invites/page.tsx` is a server component with metadata (title, description, Open Graph about digital invitations). It mounts `Navbar`, `InvitesIntroSection`, `InvitesCatalogSection` (`id="catalog"`), `InvitesPricingSection` (`id="pricing"`), `InvitesFaqSection` and `Footer`. Both anchors have `scroll-mt-20`. The intro has two in-page links, `#catalog` and `#pricing`.
  - New organisms in `src/components/organisms/`: `InvitesIntroSection.tsx`, `InvitesCatalogSection.tsx` (the only client component, holds the filter state), `InvitesPricingSection.tsx`, `InvitesFaqSection.tsx` (native `<details>`, no client JS).
  - Catalog: imports only `TEMPLATE_METADATA` and `CATEGORY_LIST`. No template component or renderer is imported. `CATEGORY_LIST` (`wedding`, `birthday`, with `id` and `label`) suited the filter as is. Filter options are All, Wedding and Birthday, and the counts shown on the buttons are computed from the registry.
  - Copy: new `src/content/invites.content.ts` (`invitesContent`: `intro`, `catalog`, `pricing`, `faq`). The price and the "live until 180 days after your event" line are read from `landingContent.pricing`, and the FAQ price answer interpolates that same price. The pricing "how it works" list reuses `landingContent.howItWorks.steps`. No QR, `/pricing` or QR route is mentioned on this page.
  - (Superseded, see todo 2.) `TemplateMetadata.previewImage` was added here and has since been removed. `TemplateCard` now takes a `livePreview` prop, which only the `/invites` catalog sets.
  - Context for H4: every card links to `/invites/<templateId>` (`TemplateCard` builds the href). The `/invites/[templateId]` route does not exist yet, so card links return 404 until H4. `next/image` is used without `unoptimized`, for local files under `public/`, so no `next.config` change is needed.

### H4. `/invites/[templateId]` preview with a gated "Customize" button
- **Intent:** Let anyone preview a template. Show the call to action. It is on by default, and a flag can disable it.
- **Expected outcomes:**
  - `src/app/invites/[templateId]/page.tsx` validates the id against the registry (`notFound()` otherwise), sets per-template metadata, and renders the template through `DynamicTemplateRenderer` in `preview` mode with sample data. A mobile and desktop viewport toggle is available (the renderer already has `viewportMode`).
  - A "Customize" button is shown. **It is enabled by default** (decision changed 2026-12-25). The flag `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED` disables it only when set to the exact string `false`, and then the button shows "Launching soon" and cannot be used. When enabled, it links to `/dashboard/invitations/new?template=<id>` (per `digital-invitations-plan.md` C2). If the middleware already redirects logged-out users from `/dashboard/*` to `/login?next=...`, a single link is enough. Until Part C ships that route, the enabled button leads to a 404.
  - Stock Unsplash sample images appear in the preview only, never in live mode, as `digital-invitations-plan.md` requires.
- **Todo:**
  1. Create the route and a client component for the preview with the viewport toggle.
  2. Find how to get sample data per template (`DEFAULT_INVITE_DATA` in `core/defaults.ts` and `TEMPLATE_SAMPLE_OVERRIDES` in `core/themeSamples.ts`) and pass it in.
  3. Add the feature flag and the disabled state.
  4. Check `generateStaticParams` against the registry to pre-render the 22 preview pages, if it works with the client-only renderer.
- **Relevant context:** `src/assets/templates/engine/DynamicTemplateRenderer.tsx`, `src/assets/templates/core/defaults.ts`, `src/assets/templates/core/themeSamples.ts`, `src/assets/templates/registry/*`, `src/app/e/[slug]/page.tsx` (public dynamic route pattern).
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `src/app/invites/[templateId]/page.tsx` is a server component. It reads `params` as a `Promise` (`const { templateId } = await params`). The existing `src/app/e/[slug]/page.tsx` is a client component that unwraps the promise in an effect, so it was not a pattern to copy. Unknown ids call `notFound()`. `generateMetadata` sets title (`<name> <category> invitation | Yaadein`), description (tagline) and Open Graph. The page shows a back link to `/invites#catalog`, category and badge, name, tagline, the price (`landingContent.pricing.price` and `priceNote`, not duplicated), the Customize button, and a note that the preview uses sample data.
  - `src/components/organisms/InvitePreviewClient.tsx` (client) holds the mobile/desktop toggle and renders `DynamicTemplateRenderer` with `mode="preview"` and `viewportMode`. The renderer is loaded with `next/dynamic` and `ssr: false` (same pattern as the gallery page), so no template code is server-rendered. The frame markup copies `TemplateStudio` (the `translate3d` plus `contain` wrapper contains the templates' fixed overlays).
  - Sample data: there was no shared helper, only a private `buildThemeData` inside `TemplateStudio.tsx`. It was moved unchanged to new `src/assets/templates/core/sampleData.ts` (exported `buildThemeData(category, templateId)`), and `TemplateStudio` now imports it, so the merge logic exists once. The page calls it on the server and passes the plain `InviteData` object to the client component.
  - Flag: `src/lib/featureFlags.ts` exports `isInvitesCustomizeEnabled()`. It returns `false` only when `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED` is exactly `"false"` (after trim), so it is **on by default**. Documented in `.env.example`. When off, the button is a disabled "Launching soon". When on, it is a single link to `/dashboard/invitations/new?template=<id>`. That route does not exist until `digital-invitations-plan.md` Part C, so **the enabled button leads to a 404 until then**.
  - Middleware and login `next` findings: `src/middleware.ts` redirects a logged-out visit to any path starting with `/dashboard` to `/login?next=<pathname>`. It uses `request.nextUrl.pathname`, so **the query string (`?template=<id>`) is dropped from `next`**. `src/app/login/page.tsx` **does not read `next` at all**: after email sign-in it always does `router.push("/dashboard")`. Google sign-in (login and signup) uses `redirectTo: <origin>/auth/callback`, and there is no `src/app/auth` route in the repo, so that callback is not handled here (not verified whether it is handled elsewhere). Result: a logged-out user who clicks Customize reaches login but lands on `/dashboard` and loses the chosen template. This is the "unverified item" in `digital-invitations-plan.md`. It is **not fixed here** (out of H4 scope). Before Part C is useful: middleware should keep the search string in `next`, the login page should read and validate `next` (same-origin paths only), and the Google callback should honour it. `signup/page.tsx` was only grepped, not read.
  - `generateStaticParams` **was used** (22 params from `TEMPLATE_METADATA`). It is safe because the page imports no template components, and the renderer is `ssr: false`. The server side only imports metadata and `buildThemeData` (which pulls in `defaults.ts`, `themeSamples.ts` and `storySamples.ts`, plain data). `pnpm build` in H6 will pre-render 22 pages. If the build fails on them, delete the function and the route falls back to on-demand rendering.
  - No QR leak: the page has no QR content and links only to `/invites#catalog`, the navbar and footer links, and the Customize target. Default sample data has `yaadeinGallery.enabled: false` and no override sets it (grep), so the templates' QR gallery block should not render in the preview. Not checked in a browser.
  - For H5/H6 to check: (1) the 22 pages build and render in a browser for both categories, plus a bad id giving the 404 page; (2) the Customize link, and the disabled state with `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED=false`; (3) the token classes used in the new files exist (`text-h2`, `text-body`, `shadow-card`, `rounded-card`, `border-text-primary`, `bg-brand-primary-subtle`, `Spinner size="lg"`), as they were only grep-checked in `tailwind.config.ts`; (4) `preview` mode skips the reveal overlay (read in both composers: `mode === "edit" || mode === "preview"`); (5) sample images are remote stock URLs, and templates do not use `next/image` (grep), so `next.config` image domains should not matter; (6) `TemplateStudio` still compiles after the `buildThemeData` move (its `EventCategory`, `InviteData` and `DEFAULT_INVITE_DATA` imports are still used). **Heavy or risky:** the mobile frame sits under the site navbar, so fixed overlays or music pills inside templates were not checked in a browser; and the 22-page pre-render at build time.

### H5. Redirect `/templates` and retire the demo page
- **Intent:** Stop exposing the unfinished studio publicly and keep old links alive.
- **Expected outcomes:** `/templates` permanently redirects to `/invites`. The page that mounts `TemplateStudio` is removed or replaced by the redirect. `TemplateStudio` itself stays, because `digital-invitations-plan.md` A5 reworks it into the editor.
- **Todo:**
  1. Replace `src/app/templates/page.tsx` with a redirect (or add a redirect in `next.config`).
  2. Make sure nothing else links to `/templates`.
- **Relevant context:** `src/app/templates/page.tsx`, `next.config.*`.
- **Status:** [x] done (2026-12-25). Not yet typechecked, linted or built. That happens in H6, as agreed.
  - `next.config.ts`: added `async redirects()` to the `nextConfig` object with one entry, `/templates` to `/invites`, `permanent: true` (HTTP 308). It sits in the base object, so it also applies when `ANALYZE=true` wraps the config. There were no nested routes, so there is no `/templates/:path*` entry.
  - Deleted `src/app/templates/page.tsx` and the now-empty `src/app/templates/` folder. A stale `.next/dev` cache still mentions the old route. It is a build artifact and is not tracked.
  - `TemplateStudio` and everything under `src/assets/templates/` are untouched, except one doc line in `src/assets/templates/README.md` (the `studio/` entry no longer says "mounted on `/templates`"; it now says it is not mounted on any route and `/templates` redirects to `/invites`). `src/assets/templates/index.ts` still exports `TemplateStudio` and `TemplateStudioProps`. The deleted page was the only route importing it, and nothing else imports it, so nothing else breaks (it stays exported for A5).
  - Grep of `yaadein-ui/src` for `/templates` links (`href`, `router.push`, strings): none left in code. The only matches are asset paths (`/assets/templates/...`, `@/assets/templates/...`) and the section id `id="templates"` on the home showcase (an in-page anchor, unrelated). There is no `middleware.ts` rule, sitemap or robots file that mentions `/templates`. `src/middleware.ts` only gates `/dashboard`. No tests reference the route.
  - **Left for H6 (not touched here):** `digital-invitations-plan.md` still says `/templates` at line 137 (A1 step: "Open `/templates` and view each of the 20 shortlisted templates"), line 328 (C2 expected outcome) and line 330 (C2 relevant context `src/app/templates/page.tsx`, which no longer exists). Note for A1 step: that step relied on the demo studio, which is now gone, so it needs another way to view templates (for example `/invites/<id>`).
  - For H6 to check in a browser: `/templates` returns 308 to `/invites`; the `redirects()` entry is picked up by `next build`.

### H6. Verify the release and keep phase 2 ready
- **Intent:** Confirm that the new front door works and that the QR product is untouched.
- **Expected outcomes:**
  - `pnpm.cmd test`, `pnpm.cmd exec tsc --noEmit`, `pnpm.cmd exec eslint src` and `pnpm.cmd build` all pass. This is the first and only point where they are run for H1 to H5, so fix every failure found here.
  - Manual check of: `/`, `/invites`, `/invites/<id>` for both categories and for a bad id, `/templates` redirect, mobile menu, and the notify-me link.
  - Manual check that `/pricing`, `/dashboard/create-event`, `/e/<existing-slug>` and the gallery still work.
  - The unmounted QR sections still compile, and their content is kept for `/qrshare`.
  - `digital-invitations-plan.md` C2 is updated to say the catalog lives at `/invites` (it currently says `/templates`).
- **Todo:** Run the checks above and record results here.
- **Status:** [x] automated checks done (2026-12-25), browser checks pending.
- **Results (2026-12-25):**
  - `pnpm.cmd exec tsc --noEmit`: pass, no output.
  - `pnpm.cmd test`: pass, 14 files and 121 tests.
  - `pnpm.cmd build`: pass. 41 static pages are generated, and `/invites/[templateId]` is pre-rendered for the registry ids (the 22 templates plus extra paths). The build printed a deprecation warning that the `middleware` file convention should be renamed to `proxy`, and a warning about `tailwind.config.ts` module type. Both are older than this work and were not changed.
  - `pnpm.cmd exec eslint src`: **fails with 3 errors and 59 warnings, none in files changed by H1 to H5.** The errors are `no-explicit-any` in `categories/wedding/BlushPetalRomance.tsx:231` and `LavenderTulleRomance.tsx:240`, and `react/no-unescaped-entities` in `CrimsonKeyDoorRomance.tsx:578`. `git status` shows no changes under `src/assets/templates/categories`, so these were already there. They belong to the template developer's files, so I left them. Fix them (or tell the template developer) before CI treats lint as blocking.
  - HTTP smoke test against the server already listening on port 3000 (probably your dev server, because my `pnpm start` failed with `EADDRINUSE`, so this did **not** test the production build): `/` 200, `/invites` 200, `/invites/wedding-azure-sea-vows` 200, `/invites/birthday-princess-castle` 200, `/invites/nope` 404, `/templates` 308, `/pricing` 200, `/dashboard/create-event` 307 (redirect to login for a logged-out user).
  - `digital-invitations-plan.md` A1 step 1, C2 outcomes and C2 context were updated to point to `/invites`.
- **Still to check by hand in a browser:** the mobile menu, the notify-me link (needs `NEXT_PUBLIC_WHATSAPP_NUMBER`), visual quality of the home page, `/invites` and the preview frame (token classes like `text-h2` and `rounded-card` were not checked visually), the mobile and desktop toggle with fixed overlays inside templates, and `/e/<existing-slug>` and the gallery.

### H7. Switch on "Customize" (later)
- **Intent:** Open the invite flow to customers once the product exists.
- **Expected outcomes:** Because Customize is now on by default (see H4), H7 is no longer "switch it on". It becomes: confirm that `/dashboard/invitations/new?template=<id>` exists and works once `digital-invitations-plan.md` Parts A to C pass their checks (editor at `/dashboard/invitations`, order and payment, public `/i/[slug]`), and remove the flag if it is no longer needed. Until then, any deployment that should not expose the button sets `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED=false`.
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
2. **Catalog thumbnails (decided):** live scaled preview of the real invitation with a palette fallback while loading. No image files are needed. Check in a browser that the scaled renders look right and that scrolling the catalog stays smooth (templates have fonts, video openers and animations).
3. **Feature flag (decided 2026-12-25):** `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED`, on by default, only `false` disables it. It is set in the environment (`.env.local` or deployment), and being a build-time `NEXT_PUBLIC_*` value it needs a rebuild to change. Open: decide whether production should set it to `false` until Part C ships, since the enabled button currently leads to a 404.
4. **Home page imagery:** the current hero uses Unsplash wedding photos with a QR phone mockup. The new hero needs its own visual (for example a phone showing an invite template). Decide who supplies it.
5. **Testimonials and the "10,000+ events" social proof** are QR-specific claims. The new home page drops them. Say if you want any invite-related social proof there instead.
6. **`/pricing` mismatch:** it will remain QR pricing and is not linked from the new home page, navbar or footer, as decided. Anyone with the old link still sees QR plans.
7. **Template count:** `digital-invitations-plan.md` says 22 in one place and 20 in the A1 and D4 steps. The home page copy should use the registry count and not a hard-coded number.
