# Digital Invitations: Implementation Plan

Last updated: 2026-12-14. Status legend: `[ ] pending`, `[-] in progress`, `[x] done`.

## 1. Overview

**Goal:** Let a logged-in user pick an invitation template, edit only its text, pay a flat ₹1499, and get a live public page at `yaadein.online/i/<unique-name>`. The page stays live until 180 days after the event date, then the data is deleted and the URL returns 404.

**Approach:**
- Templates stay as React code in `yaadein-ui/src/assets/templates/`. The server stores only a `templateId` and a JSON `content` object that mirrors `InviteData`.
- One new FastAPI router (`invitations`), one new table, and the existing Razorpay flow generalised to a second product.
- One public dynamic route, `/i/[slug]`. "Going live" is a status change after payment, not a deployment.
- Subdomains (`name.yaadein.online`) are a later add-on and are out of scope.

### Decisions (confirmed with the user)

| Topic | Decision |
|---|---|
| Delivery | Sub-page `/i/<name>` now. Subdomain later. |
| Price | Flat ₹1499 (149900 paise), server-owned. No per-template price. (Changed from ₹499 on 2026-12-25.) |
| Lifetime | Live until `event_date + 180 days`, then the row is deleted and the URL returns 404. |
| Date cap | `event_date` may be at most 1 year after the payment date (anchored to `published_at`, not "today"). |
| Login | Browse and preview without login. Login is required before editing. |
| Templates | Wedding and birthday categories only at launch, 22 templates (see "Launch templates (REVISED)"). The 2 cinematic templates are included for their design only, and their business logic is rewired to our model (step A2b). |
| Languages | English, Kannada, Tamil, Telugu, Malayalam. Arabic for the verse text only. |
| Language model | One `language` field per invitation (UI strings and `lang`). Fonts use a mixed-script stack, not a per-language switch. |
| Editing | Text, plus photos the customer uploads. No pasted photo URLs, no user audio upload, no reveal override. |
| Photos | One portrait per invitation (6 templates use it, plus the video opening circle) and up to 6 gallery photos for the two cinematic templates. Uploaded through our API, stored in R2, referenced by asset id. See "Photo uploads". |
| Opening video | Customer picks one of the 17 preset clips (about 1.2 MB each, about 20 MB total, served from `public/`). The server validates `videoId` against an allowlist. |
| Audio | A few licensed presets supplied by the user. Stored as `presetId`. |
| Gallery link | Optional link to the user's own `active` event, chosen from a dropdown. The server checks ownership. |
| Gallery PIN | Hidden by default. `showGalleryPin` toggle. The PIN is never stored in invitation content. |
| RSVP | Replaced by a WhatsApp button (`wa.me` link). Nothing stored. |
| Names | Deleted names are NOT reserved. Old links may later resolve to a new owner's page. |
| Domain | `yaadein.online` (replaces the hardcoded `yaadein.app`). |
| Translations | Machine draft, then native-speaker review per language. One-time offline job, not a runtime API. |

### Architecture

Backend: `Yaadein-api` (FastAPI, async SQLAlchemy, Alembic, Celery beat, Razorpay). Frontend: `yaadein-ui` (Next.js 16, React 19, Supabase auth, Vitest).

State machine for an invitation:
- `draft` (slug may be null) to `pending_payment` (slug reserved, order created).
- `pending_payment` back to `draft` when the reservation lapses (about 30 minutes without payment).
- `pending_payment` to `published` when payment is verified (checkout verify or webhook, both idempotent).
- `published` to `unpublished` on admin takedown.
- `published` rows are hard-deleted when `now > expires_at`.

### Constraints found in the code (ground truth)

- `payments.py` `_activate_event_for_payment` only knows about events. It must become product-aware. It is called from `/verify` and `/webhook`, and both hold a `with_for_update()` row lock on the payment.
- `PaymentOrderRequest.event_id` is required today, so invitations get their own order endpoint under the invitations router instead of changing the existing contract.
- `Payment.event_id` uses `ondelete="SET NULL"`. Use the same for `invitation_id` so payment records survive deletion (accounting and GST).
- Latest Alembic head is `e4f5a6b7c8d9`. The new migration must set `down_revision = "e4f5a6b7c8d9"`.
- Models are registered in `src/models/__init__.py` (Alembic reads `Base.metadata`).
- Celery `include=[...]` and `beat_schedule` live in `src/workers/app.py`. Tasks use `asyncio.run(...)` with `async_session_maker`.
- Schemas use a local `BaseSchema` (camelCase alias generator, `populate_by_name`, `from_attributes`).
- UI route protection: `src/middleware.ts` protects `/dashboard`, and `dashboard/layout.tsx` redirects unauthenticated users. The middleware sends users to `/login?next=<path>`.
- Template files hold their own English strings in `engine/*.tsx` (RevealOverlay, AudioPlayerPill, InteractiveRsvp, CountdownTimer, LuxurySections, YaadeinGalleryBridge, LuxuryInviteComposer).
- `AudioPlayerPill` starts playback only from a user action or an external signal, so autoplay with sound is already avoided.

### Unverified items (check before relying on them)

- Whether `/login` honours the `next` query param after sign-in.
- Whether the FastAPI DB role bypasses RLS (owner/superuser). Existing tables enable RLS in `Table_schema.sql`, so the new table should too.
- Only `LuxuryInviteComposer`, `CinematicStoryComposer` and two spec files were read in full. Every launch template must be checked visually, with and without a photo, and in all 5 languages.
- Amazon Rekognition's accepted image formats (believed to be JPEG and PNG only, 5 MB limit for bytes) are from memory, not checked against its docs. Confirm before B4b.
- `resize_image_width` in `Yaadein-api/src/services/images.py` does not convert image modes (CMYK, palette). Test it with such files before reusing it.
- Whether AWS credentials for Rekognition are configured in the production API environment (the media worker already depends on it).
- Existing `payments` RLS policies ("Users can update own payments") allow a client with a user JWT to touch their own payment rows. Publishing is driven by the API, not by the row's `status`, so this is a known gap and not part of this plan.

### Launch templates (REVISED 2026-12-21)

The original 20-template shortlist is obsolete. The other developer pushed new templates, and the user narrowed launch to the `wedding` and `birthday` categories only. The current registry (in `registry/metadata.ts` and `registry/loaders.ts`) is:

| Category | Template ids |
|---|---|
| Wedding (13) | `wedding-mediterranean-balcony`*, `wedding-azure-sea-vows`*, `wedding-muslim-nikah`, `wedding-marwari-mehendi`, `wedding-hindu-phere`, `wedding-christian-chapel`, `wedding-jain-heritage`, `wedding-sikh-anand-karaj`, `wedding-emerald-jharokha`, `wedding-burgundy-wax-seal`, `wedding-udaipur-palace`, `wedding-vogue-noir`, `wedding-amalfi-botanical` |
| Birthday (9) | `birthday-princess-castle`, `birthday-superhero-comic`, `birthday-space-galaxy`, `birthday-dino-safari`, `birthday-studio-noir`, `birthday-pastel-confetti`, `birthday-champagne-toast`, `birthday-neon-electric`, `birthday-sunlit-brunch` |

\* Rendered by `CinematicStoryComposer`, not `LuxuryInviteComposer`. Decision (2026-12-21): keep their design, rewire their logic (step A2b). Launch total: 13 wedding + 9 birthday = 22 templates.

The metadata file still holds 5 `graduation` entries that no loader serves and that no longer match `EventCategory`. They are removed in A1b.

### Photo uploads (decided 2026-12-21)

**Scope.** A single portrait (`honorees.photoAssetId`) used by `wedding-vogue-noir`, `wedding-amalfi-botanical`, `wedding-burgundy-wax-seal`, `birthday-sunlit-brunch`, `birthday-champagne-toast`, `birthday-pastel-confetti` and by the circle slot of the video opening. Up to 6 gallery photos for the two cinematic templates (this part can be cut if it slows launch). No free-text photo URLs.

**Approach: upload through our API, not presigned PUT to R2.** Images are small, and we need to read them anyway. The existing flow (`api/v1/uploads.py`, `media.py`) is scoped to events and guests, requires an active event, and trusts the client's content type, so it is not reusable for invitations. Pipeline for each upload:
1. Authenticated `multipart/form-data` to `POST /invitations/{id}/assets` (the UI `api` client already supports `FormData` and talks to the API directly through `NEXT_PUBLIC_API_BASE_URL`).
2. Reject over 8 MB. Accept JPEG, PNG and WebP only. Decode with Pillow under an explicit pixel cap (decompression-bomb guard).
3. Apply EXIF orientation, drop all metadata (removes GPS), resize to 1200 px on the long edge, encode WebP.
4. Moderate with `ModerationService` using a JPEG derivative (see Unverified items).
5. Store with `R2StorageService.upload_bytes` at `invitations/{invitation_id}/images/{asset_id}.webp`, and insert an `invitation_assets` row.

**Content stores ids, not URLs.** `content` holds `photoAssetId` and `galleryAssetIds`. The API resolves them to public URLs (`public_url`) when it returns an invitation, and ignores any `photoUrl` the client sends. This blocks hot-linking arbitrary images and lets the server verify that an id belongs to the same invitation.

**Limits and abuse.** One portrait plus 6 gallery photos per invitation. Rate limit uploads per user and cap total assets per user, because unpaid drafts can upload (free storage otherwise). Uploaded photos are public to anyone with the page URL. Keep `noindex`.

**Lifecycle.** Replacing a photo deletes the old object. When an invitation is deleted (B6), delete its R2 objects first, then the rows. Abandoned unpaid drafts would keep their photos forever, so a purge rule is needed (open question).

**Template findings that affect this (read from the code).**
- `LuxuryInviteComposer.tsx` hides the whole headline and subheadline block for `editorial-vogue-split` when there is no photo (lines about 461, 540 and 550). Photo-optional templates need a fallback layout.
- The default sample data uses stock Unsplash photos (`core/defaults.ts` lines about 20 and 122), and the two cinematic spec files use stock Unsplash gallery images. A customer must never publish those. Stock images may appear in preview only, never in live mode.
- The templates use plain `<img>`, not `next/image`, so no `next.config.ts` image host change is needed for R2 URLs.

### Changes since the plan was written (found 2026-12-21)

1. **Scope is now wedding and birthday only.** Other categories were commented out in `core/types.ts`, `core/defaults.ts`, `core/fonts.ts` and `registry/loaders.ts`. The unused category folders are still on disk.
2. **A1's price removal is not in the working tree.** `core/types.ts` has `TemplateTier`, `tier`, `priceInr` and `priceUsd` again, and `TemplateStudio.tsx` still reads them (about lines 347, 445 and 448). It also says "52 templates". Vitest does not typecheck, so passing tests do not prove the build is clean.
3. **Metadata and types disagree.** `metadata.ts` has live `category: "graduation"` entries, but `EventCategory` no longer includes it. That should fail `tsc` and `next build`.
4. **New opening-video feature.** `InviteData.openingVideo { enabled, videoId }`, 17 clips in `public/assets/templates/opening-videos/`, registry in `core/openingVideos.ts`. A user picks from a fixed preset list, so it fits the preset model (like audio). The server must validate `videoId` against an allowlist. The clips are served from `public/`, so check their total size before launch.
5. **Cinematic templates hard-code content in their spec** (`categories/wedding/MediterraneanBalconyDoors.tsx` and `AzureSeaVowsCinematic.tsx`): schedule days, hotels, FAQs, gift note, a UPI-style transfer line and "Elena & Marco" copy. This is not in `InviteData`, so a customer could not edit it and would publish someone else's sample text. They also have their own `EN / IT / HI` language switch and a full RSVP form with phone, email and dietary fields. **Decision: keep the design, replace the logic** (step A2b). Details:
   - The composer (`engine/CinematicStoryComposer.tsx`, 1,260 lines) keeps: balcony-doors reveal, hero with Ken Burns, countdown, venue chapter, fanned Polaroid gallery, day-tabbed schedule, dress code, hotel cards, gift section, FAQ accordion, share button, music toggle.
   - Spec content that moves into editable `InviteData` (all short text): schedule (days and events), hotels (name, tag, description, booking note), FAQs, gift note and contribution details, women and men attire, venue blurb, chapter headings. Images stay fixed in the spec (design, not user content).
   - Removed from the composer: the `EN / IT / HI` switch (replaced by the single `language` field), the full RSVP form (replaced by the WhatsApp button), the hard-coded "Grazie" text, and the audio URL logic (replaced by preset ids).
   - Sample content for these two templates is written in `core/themeSamples.ts` as per-template overrides. The Italian-flavoured chapter script headings remain as defaults only, and the customer can edit them.
6. **`core/themeSamples.ts`** holds per-template sample copy (`TEMPLATE_SAMPLE_OVERRIDES`), including two orphaned `baby-*` entries. It also sets `rsvp.askMealPreference` and similar flags that A2 removes.
7. **Studio props still include `onAudioUpload`** and a reveal override including a video envelope option. A5 handles both.

---

## 2. Working method

The user applies the edits by hand, one sub-task at a time. For each sub-task, the assistant gives the exact files and code, the user applies them and runs the checks, then reports back before the next step is given. Do not batch sub-tasks.

---

## Part A: Frontend template cleanup

The templates were pushed as a demo (public studio, prices, uploads, fake RSVP). Part A makes them match the plan. Tell the other developer before deleting files.

### A1. Visual check and trim the registry to 20
- **Intent:** Keep only the launch templates so every one can be tested in 5 languages.
- **Expected outcomes:** `registry/metadata.ts`, `registry/loaders.ts` and `categories/` contain exactly 20 templates. `corporate` is gone from the type, the category list and the defaults. `priceInr`, `priceUsd`, `tier` and `TemplateTier` are removed. `tsc` passes.
- **Todo:**
  1. Open `/invites/<templateId>` (the `/templates` demo page was removed and now redirects to `/invites`) and view each of the 20 shortlisted templates with `honorees.photoUrl` empty. Swap any that look broken.
  2. Remove the other 20 entries from `metadata.ts` and `loaders.ts`, and delete their files in `categories/`.
  3. Remove `corporate` from `EventCategory` (`core/types.ts`), `CATEGORY_LIST` (`core/fonts.ts`) and `DEFAULT_INVITE_DATA` (`core/defaults.ts`, same time, since it is `Record<EventCategory, ...>`).
  4. Remove `priceInr`, `priceUsd`, `tier` and `TemplateTier` from `TemplateMetadata`, and fix the uses in `studio/TemplateStudio.tsx` (lines near 313, 544, 547).
  5. Update `README.md` (it says 40) and the "Search 40 templates" placeholder.
  6. Run `pnpm.cmd exec tsc --noEmit` and `pnpm.cmd exec eslint src`.
- **Relevant context:** `src/assets/templates/registry/*`, `core/types.ts`, `core/fonts.ts`, `core/defaults.ts`, `studio/TemplateStudio.tsx`.
- **Status:** [x] done (20 templates live, tests pass; leftovers tracked in A1b)

### A1b. A1 cleanup leftovers
- **Intent:** Remove dead code left after A1 (code was commented out instead of deleted, and the unused template files are still on disk).
- **Todo (revised 2026-12-21, scope is now wedding and birthday only):**
  1. Re-remove `TemplateTier`, `tier`, `priceInr`, `priceUsd` from `core/types.ts` and every `metadata.ts` entry, and the three price/tier uses in `studio/TemplateStudio.tsx`.
  2. Collapse `EventCategory` to `"wedding" | "birthday"`.
  3. Delete the live `graduation` metadata entries and all commented-out blocks in `metadata.ts`, `loaders.ts`, `defaults.ts`, `fonts.ts`. Keep both cinematic wedding templates.
  4. Delete the unused category folders (`engagement`, `graduation`, `corporate`, `anniversary`, `baby-shower`, `other`), and the two orphaned `baby-*` entries in `core/themeSamples.ts`. Keep `CinematicStoryComposer.tsx`.
  5. Replace hard-coded template counts ("52 templates") in the studio with generic text. Update the README.
  6. Verify with `tsc --noEmit` (not only `pnpm test`, which does not typecheck).
- **Status:** [x] done (typecheck, lint and tests pass, stale-term grep is clean)

### A2. Extend the `InviteData` shape (additive only)
- **Intent:** Add the new fields without breaking any consumer, so `tsc` stays green after each step. Removals of old fields happen in the step that replaces their consumers (A3, A4, A5).
- **Expected outcomes:** `InviteData` gains `language`, `honorees.photoAssetId`, `yaadeinGallery.showPin` and `audio.presetId`, plus a `LanguageCode` type. The unused `mapYaadeinEventToInviteData` (it copies the gallery PIN and the event cover photo, and has no callers) is deleted. The sample PINs are removed from the defaults.
- **Todo:**
  1. Edit `core/types.ts`.
  2. Edit `core/defaults.ts`: add `language: "en"` and `showPin: false` to both categories, remove the sample `guestPin` values, delete the mapper and the `Event` import.
  3. Run `tsc`, `eslint` and `pnpm test`.
- **Relevant context:** `core/types.ts`, `core/defaults.ts`.
- **Status:** [x] done (typecheck, lint and tests pass)

### A2c. Photo support in the templates (new)
- **Intent:** Make the portrait optional and safe for the 6 `LuxuryInviteComposer` portrait templates: no broken layout without a photo, no stock person photo in the defaults.
- **Design note:** The engines keep reading `honorees.photoUrl`. What is saved is `photoAssetId`. The server (B4 and B4b) resolves the asset id into `photoUrl` whenever it returns an invitation, and discards any `photoUrl` a client sends. So the templates never need to know about asset ids.
- **Expected outcomes:** `editorial-vogue-split` shows its headline and subheadline when there is no photo (today both are hidden). `wax-arched-portrait` and `scrapbook-polaroid` show a dashed "Your photo" placeholder in edit and preview modes, and nothing in live mode. The stock Unsplash `photoUrl` values are gone from `core/defaults.ts`. `RevealOverlay` needs no change: its video circle already falls back to the monogram.
- **Out of scope here:** the two cinematic templates. Their stock hero, gallery, dress-code and hotel images are handled in A2b, because that step decides where customer gallery photos live.
- **Todo:**
  1. Add `engine/PortraitPlaceholder.tsx`.
  2. Edit `engine/LuxuryInviteComposer.tsx` (import, three derived flags, two placeholder blocks, three vogue-split conditions).
  3. Delete the two stock `photoUrl` entries in `core/defaults.ts`.
  4. Extend `core/defaults.test.ts`.
  5. Visually check the 6 portrait templates with no photo, and with a photo pasted in the current studio URL field.
- **Relevant context:** `engine/LuxuryInviteComposer.tsx` (hero variants), `engine/RevealOverlay.tsx` (circle slot at line 223, unchanged), `core/defaults.ts`.
- **Status:** [x] done (typecheck, lint and tests pass, browser check OK)

### A2b. Make the cinematic templates editable (new)
- **Intent:** Keep the two cinematic designs but remove their hard-coded content, their own language switch and their own RSVP form, so a customer can edit all visible text.
- **Expected outcomes:** `InviteData` gains an optional `story` block (schedule days, hotels, FAQs, gift note and details, women and men attire, venue blurb, chapter headings). `CinematicStorySpec` keeps only design data (colours, images, reveal variant). The composer reads text from `data.story` and fixed UI labels from the shared string dictionary. The `EN / IT / HI` switch, the RSVP form and the "Grazie" copy are removed.
- **Todo:**
  1. Add `StoryContent` to `core/types.ts` and `InviteData.story?`.
  2. Move text out of the two spec files into per-template defaults in `core/themeSamples.ts`.
  3. Edit `CinematicStoryComposer.tsx` to read from `data.story`, remove the language switch and RSVP form, and add the WhatsApp button.
  4. Bound the content sizes (max days, events, hotels, FAQs) so the server schema in B3 can enforce the same limits.
- **Relevant context:** `engine/CinematicStoryComposer.tsx`, `categories/wedding/MediterraneanBalconyDoors.tsx`, `categories/wedding/AzureSeaVowsCinematic.tsx`, `core/themeSamples.ts`.
- **Status:** [-] in progress. Split into small steps:
  - A2b-1: [x] done. `StoryContent` type, `InviteData.story?`, `core/storyLimits.ts` with tests (additive).
  - A2b-2: [x] done. Sample story text lives in `core/storySamples.ts`, attached in `themeSamples.ts`, checked against the limits by a test.
  - A2b-3: [x] done. `core/strings.ts` dictionary (EN, KN, TA, TE, ML) with tests. KN/TA/TE/ML are machine drafts; `REVIEWED_LANGUAGES` lists only `en` until native review (D4 must require all five).
  - A2b-4: rewrite `CinematicStoryComposer.tsx`, in four steps:
    - 4a: read schedule, attire, hotels, FAQs, gift and chapter text from `data.story` (fallback `STORY_SAMPLES[spec.id]`); index keys; hotel stock photos replaced by an icon header (a customer's hotel must not show someone else's photo).
    - 4b: replace `LANG_COPY`, the EN/IT/HI switch and all hard-coded labels with `getStrings(data.language)`.
    - 4c: remove the RSVP form, "Grazie", `ConfettiBurst` and the form state; add `WhatsAppRsvp`.
    - 4d: audio is deferred to A4 (the composer keeps `audioUrl` until presets exist).
  - A2b-5: trim the two spec files to design data, then remove `RsvpSubmission` and `onRsvpSubmit`.
  - Decision: the 15 `chapterLabels` move into `story.chapters` (all strings, sample-filled). The studio will expose only the few that are real content (venue blurb, quotes, closing note).

### A3. Replace RSVP with the WhatsApp button; fix share URL, PIN and maps link
- **Intent:** Remove the fake RSVP, stop leaking the PIN, and use the real domain.
- **Expected outcomes:** A WhatsApp button replaces `InteractiveRsvp`. `ShareInviteButton` and the QR code use `NEXT_PUBLIC_SITE_URL` (`https://yaadein.online`). The gallery bridge prints the PIN only when it is provided in resolved public data. `buildMapsLink` only accepts `https://`.
- **Todo:**
  1. Add `NEXT_PUBLIC_SITE_URL` to `.env.example` and a small `lib/site.ts` helper.
  2. Replace `engine/InteractiveRsvp.tsx` with `WhatsAppRsvp` and keep `ShareInviteButton`. Update `index.ts` exports and the composer.
  3. Edit `engine/YaadeinGalleryBridge.tsx` (QR payload, PIN visibility).
  4. Edit `buildMapsLink` in `engine/LuxurySections.tsx`.
  5. Remove `rsvp.contactEmail`, `askMealPreference`, `askPlusOne`, `allowPerEventSelection` from `core/types.ts`, `core/defaults.ts` and `core/themeSamples.ts`, now that their only consumer (`InteractiveRsvp`) is gone. Make `yaadeinGallery.eventSlug` and `guestPin` optional and treat them as server-resolved values that are never saved.
- **Relevant context:** `engine/InteractiveRsvp.tsx`, `engine/YaadeinGalleryBridge.tsx`, `engine/LuxurySections.tsx:5`, `engine/LuxuryInviteComposer.tsx`.
- **Status:** [x] done (typecheck, lint and tests pass). Added `lib/site.ts`, `core/links.ts` (`buildMapsLink`, `buildWhatsAppLink`), `engine/WhatsAppRsvp.tsx`, `engine/ShareInviteButton.tsx`. Deleted `InteractiveRsvp.tsx` and the four RSVP flags. The WhatsApp card shows only once the number is valid (10 digits, or 11 to 15 with country code); this is intended. The cinematic composer still has its own RSVP form until A2b-4. Making `eventSlug`/`guestPin` optional is deferred to A5, because the studio still has inputs for them.

### A4. Audio presets
- **Intent:** Replace user audio upload with a short list of licensed presets.
- **Expected outcomes:** `core/audio-presets.ts` lists the presets (id, label, file URL). `AudioPlayerPill` resolves `presetId` to a URL. Tracks live on the user's own storage or CDN.
- **Todo:**
  1. User supplies the audio files and licence terms (allows public streaming for paying customers). Files are small (MP3/AAC, about 96 to 128 kbps).
  2. Create the preset registry and update `AudioPlayerPill.tsx`.
  3. Keep playback tied to a user action (reveal tap or play button).
  4. Switch the engines to `audio.presetId`, but keep `audio.audioUrl` in the type until A5 deletes the studio upload code, so `tsc` stays green.
- **Relevant context:** `engine/AudioPlayerPill.tsx`, `engine/RevealOverlay.tsx`.
- **Status:** [ ] pending (blocked on audio files from the user)

### A5. Rework `TemplateStudio` into a controlled editor
- **Intent:** Turn the 1,300-line demo into a reusable editor that takes data in and returns data out, with text-only fields.
- **Expected outcomes:** No audio upload (three duplicate handlers removed), no photo URL, no reveal override, no free-text event slug or PIN. Props become controlled (`value`, `onChange`, `templateId`). The editor and preview are separate components. Fields are a gallery-event dropdown, language selector, date picker for `primaryDateISO`, and WhatsApp number.
- **Todo:**
  1. Extract the preview pane and the editor form into separate files under `studio/`.
  2. Remove the upload code and unused state.
  3. Replace `onPublishTemplate` and the toast with `onChange` and `onSave` props.
  4. Add language, date picker, `showGalleryPin` toggle and event dropdown (data comes in as a prop).
  5. Replace the photo URL input with an image uploader driven by an `onUploadImage(file, kind)` prop that returns `{ assetId, url }` (the studio stays decoupled from the API).
  6. Remove the leftover fields from `core/types.ts` (`audio.audioUrl`, `sourceType`, `fileName`, `rightsConfirmed`, `rightsConfirmedAt`) and the studio inputs for `eventSlug`, `guestPin` and `onAudioUpload`.
- **Relevant context:** `studio/TemplateStudio.tsx` (props at line 30, audio handlers near 168, 327, 445).
- **Status:** [ ] pending

---

## Part B: Backend (`Yaadein-api`)

### B1. Config, pricing constant and slug rules
- **Intent:** Put the shared rules in pure, testable code first.
- **Expected outcomes:** `INVITATION_PRICE_PAISE = 49900` in `src/core/plans.py`. `src/core/invitations.py` has the slug regex (`^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$`, 3 to 40 chars), the reserved-word list (`admin`, `api`, `www`, `yaadein`, `login`, `signup`, `dashboard`, `i`, `e`, and so on), the allowed template-id set, allowed languages, and expiry helpers.
- **Todo:**
  1. Add the constant and the module.
  2. Add unit tests for slug validation and expiry math.
- **Relevant context:** `src/core/plans.py`, `src/api/v1/events.py` (`_slugify`, line 85, as a style reference only).
- **Status:** [ ] pending

### B2. Model, migration and RLS
- **Intent:** Persist invitations and link payments to them.
- **Expected outcomes:** `Invitation` model with: `id`, `owner_id` (FK users, CASCADE), `template_id`, `slug` (unique, nullable), `slug_reserved_at`, `status`, `content` (JSONB), `language`, `event_date`, `event_id` (FK events, SET NULL, nullable), `show_gallery_pin`, `published_at`, `expires_at`, `created_at`, `updated_at`. `Payment.invitation_id` (FK, SET NULL). Alembic migration `down_revision = "e4f5a6b7c8d9"` with indexes on `owner_id` and `expires_at`, and RLS enabled on `invitations`.
- **Todo:**
  1. Create `src/models/invitation.py`, register it in `src/models/__init__.py`.
  2. Add `invitation_id` to `src/models/payment.py`.
  3. Write the migration (raw SQL style like `e4f5a6b7c8d9`) and run `alembic upgrade head` locally, then `downgrade -1` and `upgrade head`.
  4. Update `src/migrations/versions/Table_schema.sql` with the new table and RLS.
- **Relevant context:** `src/models/album.py` (JSONB pattern), `src/models/payment.py`, `src/migrations/versions/e4f5a6b7c8d9_add_payment_add_on_ids.py`.
- **Status:** [ ] pending

### B3. Schemas and content validation
- **Intent:** Enforce text-only, bounded content on the server.
- **Expected outcomes:** `src/schemas/invitation.py` with a Pydantic model mirroring `InviteData` (extra fields forbidden, per-field `max_length`, `https`-only URLs, a normalised WhatsApp number, a known `audio.presetId`, a known `language`). Request and response models (draft create, update, slug check, public view, owner view).
- **Todo:**
  1. Write the models with `BaseSchema` (camelCase).
  2. Unit-test rejection of unknown fields, long text, and `javascript:` or `http:` URLs.
- **Relevant context:** `src/schemas/event.py`, `src/schemas/payment.py`, UI `core/types.ts` after A2 (the two shapes must match).
- **Status:** [ ] pending (depends on A2)

### B4. Invitations router: draft, update, slug check, list, public read
- **Intent:** The CRUD surface for the owner and the unauthenticated read for the public page.
- **Expected outcomes:** Endpoints under `/api/v1/invitations`: `POST` (create draft), `GET` (own list), `GET /{id}`, `PATCH /{id}` (content, language, date, event link, PIN toggle), `GET /slug-check?slug=`, `PUT /{id}/slug`, `GET /public/{slug}`. Rules: owner-only access; the date must not be in the past and must be at most 1 year from the cap anchor; a linked event must be owned by the user and `active`; the public read returns 404 if unpublished or expired, includes the linked event slug, and includes the PIN only when `show_gallery_pin` is true. Stale unpaid slug reservations (older than about 30 minutes) are released when someone claims the name. Rate-limit slug checks with `rate_limit.hit`.
- **Todo:**
  1. Create `src/api/v1/invitations.py`, register it in `src/api/v1/__init__.py` and `src/main.py` with `prefix="/api/v1/invitations"`.
  2. Add `Cache-Control` on the public read.
- **Relevant context:** `src/api/deps.py` (`get_current_user`), `src/services/rate_limit.py`, `src/api/v1/events.py` (resolve and ownership patterns).
- **Status:** [ ] pending

### B4b. Image assets: upload, replace, delete (new)
- **Intent:** Let the owner upload invitation photos through the API with server-side validation.
- **Expected outcomes:** `POST /api/v1/invitations/{id}/assets` (multipart: `file`, `kind` = `portrait` or `gallery`), `DELETE /api/v1/invitations/{id}/assets/{asset_id}`. Owner only. Enforces size, type, pixel cap, per-invitation counts (1 portrait, 6 gallery), per-user rate limit and total cap. Strips metadata, resizes, converts to WebP, moderates, stores in R2 under `invitations/{invitation_id}/images/`. Uploading a new portrait replaces the old one and deletes the old object. Owner and public views return resolved URLs. A new `src/services/invitation_images.py` holds the image pipeline so it can be unit-tested without HTTP.
- **Todo:**
  1. Add the service and the two endpoints.
  2. Confirm Rekognition's accepted formats and the behaviour of `resize_image_width` on CMYK and palette images (see Unverified items).
  3. Add the per-user cap and rate limit with `rate_limit.hit`.
- **Relevant context:** `src/services/storage.py` (`upload_bytes`, `delete_object`, `delete_objects`), `src/services/media_urls.py` (`public_url`), `src/services/moderation.py`, `src/services/images.py`, `src/services/rate_limit.py`, `src/workers/tasks/media.py` (how moderation is called today).
- **Status:** [ ] pending (depends on B2)

### B5. Payment generalisation
- **Intent:** Charge ₹1499 and publish the invitation through the existing verified flow.
- **Expected outcomes:** `POST /api/v1/invitations/{id}/order` (owner only, needs a slug, content valid, date valid, status not `published`) creates a `Payment` with `invitation_id`, amount from `INVITATION_PRICE_PAISE`. `_activate_event_for_payment` becomes product-aware: for an invitation payment it sets `published`, `published_at`, and `expires_at = event_date + 180 days`, and re-checks the date cap against `published_at`. It stays idempotent. `PaymentResponse` gains `invitation_id` and `invitation_status`. Webhook and verify need no contract changes.
- **Todo:**
  1. Add the order endpoint and refactor the activation helper in `src/api/v1/payments.py`.
  2. Update `src/schemas/payment.py` and `_to_response`.
  3. Make sure the slug is still held by this invitation at activation time (conflict handling).
- **Relevant context:** `src/api/v1/payments.py` (activation helper at line 55, verify at 216, webhook at 272), `src/services/razorpay.py`.
- **Status:** [ ] pending

### B6. Expiry worker
- **Intent:** Delete invitations 180 days after the event.
- **Expected outcomes:** `src/workers/tasks/invitations.py` with `delete_expired_invitations` (async helper plus `asyncio.run` wrapper). Added to `include=[...]` and `beat_schedule` (daily). The public read also returns 404 when `now > expires_at`, so there is no gap before the job runs.
- **Todo:**
  1. Write the task and register it in `src/workers/app.py`.
  2. Confirm `Payment.invitation_id` becomes NULL after deletion.
- **Relevant context:** `src/workers/app.py`, `src/workers/tasks/media.py` (task style).
- **Status:** [ ] pending

### B7. Backend tests
- **Intent:** Cover the payment path and the access rules, as the existing suites do.
- **Expected outcomes:** `tests/api/test_invitations.py` covers: ownership, content validation, slug rules and reserved words, reservation release, date cap, order amount (149900), verify publishes, webhook publishes, idempotency, expired returns 404, PIN visibility toggle, and event-link ownership. A worker test covers deletion.
- **Todo:** Reuse `create_test_user` and the Razorpay mock pattern from `tests/api/test_payments.py`.
- **Relevant context:** `tests/api/test_payments.py`, `tests/conftest.py`.
- **Status:** [ ] pending

---

## Part C: Frontend features (`yaadein-ui`)

### C1. API service, types and proxies
- **Intent:** Connect the UI to the new endpoints using the repo's existing patterns.
- **Expected outcomes:** `src/types/api/invitations.types.ts`, `src/lib/api/invitations.service.ts` (camelCase mapper, uses `api` from `client.ts`), a thin proxy `src/app/api/payment/create-invitation-order/route.ts` (using `forwardToApi`), and Vitest tests in the style of `src/app/api/payment/routes.test.ts`. The existing `/api/payment/verify` proxy is reused.
- **Relevant context:** `src/lib/api/client.ts`, `src/lib/api/payments.service.ts`, `src/lib/payment/forward.ts`.
- **Status:** [ ] pending

### C2. Catalog and "Customize" flow
- **Intent:** Public browse and preview, with login at the point of editing.
- **Expected outcomes:** The read-only catalog and preview already exist at `/invites` and `/invites/[templateId]` (built in `invites-launch-plan.md` H3 and H4), and `/templates` redirects to `/invites`. This step adds the language toggle to the preview, makes "Customize" send logged-out users to `/login?next=...` (including the query string, which the middleware currently drops) and logged-in users to `/dashboard/invitations/new?template=<id>`, which creates a draft and redirects to the editor. The "Digital Invitations" nav entry is already added (H1).
- **Todo:** Verify `/login` honours `next`. Find the Navbar file (`src/components/organisms/Navbar.tsx` was reported by research but not opened).
- **Relevant context:** `src/app/invites/[templateId]/page.tsx`, `src/components/organisms/InvitePreviewClient.tsx`, `src/middleware.ts`, `src/app/login/page.tsx`. Known gaps: the login page does not read `next`, and the middleware keeps only the pathname in `next`.
- **Status:** [ ] pending

### C3. Dashboard list
- **Intent:** Let owners see, edit and open their invitations.
- **Expected outcomes:** `/dashboard/invitations` lists invitations with status, public link and expiry. A link is added to the dashboard.
- **Relevant context:** `src/app/dashboard/page.tsx` (server component pattern with `createClient`).
- **Status:** [ ] pending

### C4. Editor page
- **Intent:** The login-gated editing experience.
- **Expected outcomes:** `/dashboard/invitations/[id]` uses the Part A editor with autosave (debounced `PATCH`), a live slug check (debounced, shows availability), language selector, date picker, event-link dropdown (from the user's active events), PIN toggle with a warning, and WhatsApp number with a "this number is public" notice. Zod schema in `src/lib/schemas/`.
- **Relevant context:** `src/lib/schemas/createEvent.schema.ts`, `src/components/organisms/CreateEventWizard.tsx` (react-hook-form pattern).
- **Status:** [ ] pending

### C5. Checkout
- **Intent:** Pay ₹1499 and show the live link.
- **Expected outcomes:** A shared Razorpay helper extracted from `Step1ChoosePlan.tsx` (script loader and typed checkout) is used by both the event wizard and the invitation checkout. After verification, success requires `invitationStatus === "published"`. The success screen shows the link, a copy button and a WhatsApp share button.
- **Todo:** Extract carefully so existing wizard tests keep passing.
- **Relevant context:** `src/components/organisms/create-event/Step1ChoosePlan.tsx` (script loader at about line 58, checkout at about 108 to 174).
- **Status:** [ ] pending

### C6. Public page `/i/[slug]`
- **Intent:** The shareable invitation.
- **Expected outcomes:** A server component fetches `GET /public/{slug}`, then renders `DynamicTemplateRenderer` in live mode with `lang` set. `generateMetadata` sets title, description and Open Graph tags. `robots: noindex`. `notFound()` for missing, unpublished or expired invitations, with a friendly 404. The countdown is client-only to avoid hydration mismatch. A share image can follow after launch if needed.
- **Relevant context:** `src/app/e/[slug]/page.tsx` (existing public route pattern), `engine/DynamicTemplateRenderer.tsx`.
- **Status:** [ ] pending

---

## Part D: Languages and release

### D1. Fonts and script-aware styling
- **Intent:** Render Kannada, Tamil, Telugu, Malayalam and Arabic text correctly.
- **Expected outcomes:** The font stack is each template's Latin font first, then Noto Serif / Noto Sans for Kannada, Tamil, Telugu, Malayalam, and Noto Naskh Arabic (or Amiri). Letter-spacing and `uppercase` are removed for non-English languages. The verse block uses `dir="auto"` and the right `lang`. Decide between Google Fonts and `next/font` self-hosting (the current runtime `<link>` causes a flash of unstyled text).
- **Relevant context:** `core/fonts.ts`, `engine/TemplateFontLoader.tsx`, `styles/templates.css`, `engine/LuxuryInviteComposer.tsx` (tracking classes).
- **Status:** [ ] pending

### D2. String dictionary and localised dates
- **Intent:** Translate the fixed labels.
- **Expected outcomes:** A typed dictionary (`strings[language]`) covers every hardcoded English label in `engine/*.tsx` (list in the research: RevealOverlay, AudioPlayerPill, CountdownTimer, share button, WhatsApp button and message, "Schedule & Venues", gallery bridge labels). `displayDate` is generated with `Intl.DateTimeFormat` (`kn-IN`, `ta-IN`, `te-IN`, `ml-IN`) and can be overridden by the user.
- **Status:** [ ] pending

### D3. Translations and per-language sample content
- **Intent:** Correct wording, reviewed by native speakers.
- **Expected outcomes:** Reviewed strings and sample content for the 4 Indian languages. Catalog previews show the visitor's chosen language.
- **Todo:** Machine draft, then native review per language. The user decides the engine and the reviewers.
- **Status:** [ ] pending (blocked on reviewers)

### D4. QA and go-live
- **Intent:** Verify the whole path before launch.
- **Expected outcomes:**
  - All 20 templates tested in 5 languages with long text on mobile and desktop.
  - The end-to-end path works: browse, login, edit, slug, pay, live page, edit after publish, expiry, 404.
  - Env vars set: `NEXT_PUBLIC_SITE_URL`, `CORS_ORIGINS` includes `https://yaadein.online`, Razorpay webhook configured, Celery worker and beat running.
  - `REMEDIATION_PLAN.md` style notes added to the READMEs.
- **Validation commands:** the checklist in `REMEDIATION_PLAN.md` section 6 (`pytest`, `ruff`, `mypy`, `tsc`, `eslint`, `pnpm test`, `pnpm build`).
- **Status:** [ ] pending

---

## 3. Order of work

Part A in this order: A1, A1b (done), A2, A2c, A2b, A3, A4, A5. Then B1 to B7 (including B4b), then C1 to C6, then D1 to D4. Each step must leave `tsc`, `eslint` and `pnpm test` green. A4 and D3 can wait for the audio files and translations, and the later steps are not blocked by them except where marked.

## 4. Open items for the user

1. Audio files and licence terms (A4).
2. Reviewers for Kannada, Tamil, Telugu and Malayalam (D3).
3. Confirm whether the other developer is still editing `src/assets/templates/` (merge conflicts).
4. Abandoned drafts: how long may an unpaid draft (and its uploaded photos) live before it is purged? Needed for B6.
5. Photo cropping: uploaded photos are centre-cropped by CSS (`object-cover`), so faces can be cut off in the arched and polaroid frames. Accept this for launch, or add a simple crop step in the editor?
6. Gallery photos for the two cinematic templates: keep in launch scope, or launch with the portrait only?
7. HEIC photos from iPhones are not supported by Pillow without an extra package. Test an iPhone upload, then decide whether to add support.
