# Yaadein Remediation Plan

Tracks the work to fix the gaps found in the code review of `Yaadein-api` (FastAPI) and `yaadein-ui` (Next.js).
Each task lists **what we are trying to achieve**, its **status**, and the **main files**.

Status legend: `DONE` finished and verified, `PARTIAL` code written but not fully verified or wired, `TODO` not started.

Last updated: 2026-12-09.

---

## 1. Decisions made

| Topic | Decision |
|---|---|
| Scope | Payments/security, core data flow, accessibility/performance, conventions/cleanup. All four are in scope. |
| Order | Backend first, then frontend. |
| Payment truth | The backend owns it. Next.js payment routes are thin proxies that forward the user's JWT. |
| Payment schemas | camelCase on the wire. |
| Guest PIN | Enforced server-side at guest registration. |
| Event identifier | The frontend resolves slug to UUID once on the guest page and uses the UUID after that. |
| Cleanup depth | Medium: delete dead code, add `logger.ts` and `storage.ts`, remove `any`, add Vitest unit tests for payment, upload and event mapping. No Playwright, no large refactor. |
| Stale API tests | `test_events`, `test_guests`, `test_albums` (8 failures) are left for a separate cleanup. |

---

## 2. Backend (`Yaadein-api`)

### B1. Server-side payments: DONE

**Goal:** A client can no longer mark an event as paid or active without a real, verified Razorpay payment. Prices are set by the server, not the browser.

- `POST /payments/orders`: server-priced, host only, event must be `pending`. Accepts an optional `plan`, because the wizard creates the event before the plan step.
- `POST /payments/verify`: HMAC signature check, idempotent activation.
- `POST /payments/webhook`: Razorpay webhook with its own secret.
- `GET /payments/events/{id}`: payment history for an event.
- The three old bypass endpoints are removed.
- `PATCH /events/{id}` returns 403 for `status` and `plan` unless the caller is an admin.
- Plans, add-ons and aliases live in `src/core/plans.py`. `pro` is an alias for `premium`. Add-on codes are `qr_2_days` and `qr_5_days`.
- Migration `e4f5a6b7c8d9` adds `payments.add_on_ids`.
- New config: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
- Verification: `tests/api/test_payments.py`, 29 tests pass.

### B2. Guest access, PIN and face search: DONE

**Goal:** Only people who belong to an event can see its photos, and face search respects consent.

- New dependencies in `src/api/deps.py`: `get_optional_user`, `Viewer`, `get_viewer`, `authorize_event_viewer`, `authorize_identity_for_event`.
- The gallery, face search, albums, downloads and uploads require the host, an admin, or a guest registered for that event.
- Guest registration checks the PIN: 403 for a wrong or missing PIN, 429 when throttled (`src/services/rate_limit.py`, `src/services/guest_pin.py`).
- `GET /events/{id_or_slug}` shows `guestPin` to the host only. Everyone else sees `hasPin`.
- Face search is rebuilt: 403 when disabled, rate limited, 10 MB cap, filtered on consent, purge date, visible media and a distance threshold. It no longer falls back to arbitrary photos.
- Verification: `tests/api/test_guest_access.py`, 55 tests pass.

### B3. Upload gating and gallery quality: DONE

**Goal:** Uploads only work while an event is open, and the gallery returns correct, paginated, real data.

- `authorize_event_upload` returns 409 unless the event is `active` and inside its upload window.
- Confirm hardening: the object key must be under `events/{id}/originals/`, a missing object returns 400, a storage error returns 502, new media starts as `pending_verify`, and the Celery job is queued after commit (503 and row removed if the queue is down).
- Gallery: keyset cursor on `(created_at, id)`, `albumId` query alias, `search` matches album names, real `albumIds` and `mediaCount`, batched counts in `list_events`.
- URLs are built from `MEDIA_BASE_URL` (`src/services/media_urls.py`), with WebP thumbnails and previews.
- CORS is limited to `CORS_ORIGINS` with credentials off. The bucket check runs once per process.
- `docs/api_design_guide.md` is updated.

### B4. Multipart chunk size mismatch: DONE (this session)

**Goal:** Large uploads (over 8 MB) must not corrupt or fail. The API told the browser to use 8 MB chunks but created part URLs for 10 MB chunks. The browser sliced at 8 MB, so a 25 MB file got 3 part URLs for 4 slices.

- One shared constant, `UPLOAD_CHUNK_SIZE_BYTES` (8 MB), in `src/services/storage.py`. Both `generate_presigned_multipart_upload_urls` and the presign endpoint now use it.
- New test `test_multipart_part_count_matches_advertised_chunk_size` in `test_guest_access.py`.
- `tests/api/test_uploads.py` expectations updated from 10 MB / 3 parts to 8 MB / 4 parts.
- Verification: 55 tests pass in `test_guest_access.py`. `ruff` and `mypy` show only the errors that existed before.

### Deploy notes for the backend

- Set `CORS_ORIGINS` and `MEDIA_BASE_URL`.
- Run uvicorn with `--proxy-headers` and set `FORWARDED_ALLOW_IPS`, so rate limits see the real client IP.
- The rate limiters fail open if Redis is down.
- A 4-digit PIN is only as strong as the throttling in front of it.
- Face search has only been tested with mocked embeddings.

---

## 3. Frontend (`yaadein-ui`)

### F1. Payments and guest join: DONE, with follow-ups

**Goal:** The UI uses the new payment and guest endpoints. It never decides what a plan costs or whether an event is active.

Done:
- `src/lib/payment/forward.ts` and `src/lib/api/payments.service.ts` (`createOrder`, `verify`, `PaymentError`).
- `src/app/api/payment/create-order/route.ts` and `verify/route.ts` are thin proxies that forward only the allowed fields.
- `events.service.ts` and `events.types.ts` use camelCase. Events now show their real name and counts. Before, the mappers read snake_case, so `name` fell back to the slug and counts were zero.
- `Step1ChoosePlan.tsx`: server-priced order, verification through the API, success only when `eventStatus === "active"`, add-ons keyed by `code`, typed Razorpay interface, script loaded on demand.
- `CreateEventWizard.tsx` no longer activates events itself.
- `GuestAuthGate.tsx`: PIN input when `hasPin`, face-search consent through `ConsentBanner`, handling for 403 and 429, `role="alert"` on errors.
- Billing page shows amounts in rupees (the old code divided by 100).
- `client.ts` prefers FastAPI's `detail` for error messages.
- Plan `pro` is now `premium` everywhere. The unused infra-cost display is removed.
- Deleted: `checkout.tsx`, `razorpay-button.tsx`, `lib/payment/razorpay.ts`, `api/webhooks/payment/route.ts`, `payment.service.ts`, a stray lockfile copy. The `razorpay` npm package is removed.

Follow-ups (still open):
- [x] Re-run `pnpm.cmd exec tsc --noEmit` and `pnpm.cmd build` after removing the `razorpay` package. The last attempt was cancelled, so this has not been confirmed. Done: both pass.
- [x] Review the `pnpm-lock.yaml` diff for unrelated dependency changes. Reviewed: the changes are `razorpay` and its dependencies (axios, form-data, and so on) removed, `vitest` and its dependencies added, and `jszip` removed. Nothing unrelated.
- [x] Remove the unused `Image` import in `GuestUploadScreen.tsx`.
- [x] Replace `zodResolver(createEventSchema as any)` at `CreateEventWizard.tsx:32`. Also removed the `as any` casts in `login` and `signup`.
- [x] Document that Razorpay keys now live on the API only, and that `NEXT_PUBLIC_RAZORPAY_KEY_ID` is no longer used. Added `.env.example` and a new `README.md`.
- [ ] Decide whether the billing page should keep reading the `payments` table through Supabase or switch to `GET /payments/events/{id}`.

### F2. Data wiring: DONE

**Goal:** Every screen shows real data from the API: the gallery, albums, uploads, face search and deletes. Nothing is a stub, and no code reads snake_case from an API that sends camelCase.

Written earlier, now type-checked:
- `src/lib/api/media.mapper.ts` (new): camelCase mapper for media, albums and gallery. It maps API `image` to UI `photo`, and pipeline states (`pending_verify`, `visible`, `duplicate`, and so on) to `processing`, `ready` and `rejected`.
- `src/lib/storage.ts` (new): safe, typed access to the saved guest session.
- `src/lib/api/media.service.ts` (rewritten):
  - `getGallery` calls `GET /events/{id}/gallery` with `albumId`, `cursor` and `search`.
  - `faceSearch` posts multipart `image` to `/face-search`.
  - `deleteMedia` calls `DELETE /media/{id}`.
  - Presign and confirm send camelCase bodies.
  - Guest headers `X-Event-ID` and `X-Guest-Session-ID` are added automatically.
  - The emoji `console.log` is gone.
- `src/lib/realtime/gallery.realtime.ts`: now listens for `UPDATE` where `status` becomes `visible`, and calls a plain callback, because the raw database row has no URLs.
- `GalleryScreen.tsx`: a realtime event now refetches the gallery query instead of inserting a raw row.

Still to do:
- [x] Update `upload.service.ts` to the new signatures: `requestPresignedUrls(req, guestSessionId)` and `confirmUpload(payload, guestSessionId)`. `confirmUpload` now returns the mapped `Media`, so the placeholder object built from `URL.createObjectURL` can go (this also fixes a memory leak).
- [x] Update `media.service.mock.ts` so its signatures and return types match the real service.
- [x] Remove `getAlbums` calls (`dashboard/event/[id]/page.tsx`, `e/[slug]/gallery/page.tsx`, mock). Albums now come back inside the gallery response.
- [x] Resolve the slug to the event UUID once on `/e/[slug]` and pass the UUID to the gallery page. `e/[slug]/gallery/page.tsx` currently passes the slug to `getGallery`.
- [x] Use `getGuestAuth` and `saveGuestAuth` from `storage.ts` in `GuestAuthGate.tsx`, `e/[slug]/page.tsx` and `GuestUploadScreen.tsx` instead of three separate `localStorage` parsers.
- [x] Dashboard realtime: apply the same refetch-on-visible change in `dashboard/event/[id]/page.tsx`.
- [x] Replace client-side JSZip in the dashboard with the export endpoints (`POST /events/{id}/exports`, then poll `GET .../exports/{export_id}`), and single downloads with `GET /media/{event_id}/{media_id}/download`. Reason: the browser currently downloads every file into memory. The API download route takes `?redirect=false` to return `{downloadUrl}` as JSON, because a plain link cannot send the Bearer token. The `jszip` package has been removed.
- [x] Fix the dashboard error state. Today a failed load leaves a permanent spinner.
- [ ] Add API-side `mediaCount` and `albumIds` to the UI types if anything still needs them.
- [x] Run `tsc`, `eslint` and `pnpm.cmd build`. Done.

### F3. Accessibility, performance, cleanup, tests, docs: DONE EXCEPT 5 ITEMS BELOW

**Goal:** The UI works with a keyboard and screen reader, loads quickly on slow networks, has no dead code or `any`, has tests for the risky logic, and the documentation matches the code.

Accessibility:
- [x] One Radix-based lightbox with dialog semantics, focus trap and focus return, replacing the hand-built overlay in `GalleryScreen.tsx` and the duplicate in the dashboard. New `MediaLightbox.tsx`. `SlideshowViewer` also moved to Radix Dialog.
- [x] `aria-label` on icon-only buttons, for example the remove button in `GuestUploadScreen` and the labels on the `ConsentBanner` checkbox.
- [x] Visible focus styles. `SlideshowViewer` needs a close button label and focus handling.

Performance:
- [x] Lazy-load `html2canvas` where it is used, so it is not in the first bundle.
- [x] Revoke object URLs created for previews.
- [ ] Measure before and after (bundle size, Lighthouse). Revert any change that is within noise.
- [x] Remove `unoptimized` on images served from the media CDN where it is safe, or document why it stays. Kept on the lightbox, with a comment: signed storage URLs are not in `next.config.ts` image domains.

Cleanup:
- [x] Add `lib/logger.ts` and replace `console.*` calls.
- [x] Remove the remaining `any` types (for example `e/[slug]/gallery/page.tsx` state). None left in `src` (checked with a search for `: any`, `as any` and `any[]`).
- [x] Fix the `react-hooks/set-state-in-effect` and `react-hooks/immutability` ESLint errors (for example `dashboard/event/[id]/page.tsx:191`).
- [ ] Replace hardcoded colours and copy with theme tokens and content files.
- [ ] Remove unused files and exports found by the review.
- [x] Final ESLint count compared with the starting point of 25 errors and 49 warnings. Result: 0 errors, 35 warnings (was 25 errors, 49 warnings).

Tests:
- [x] Add Vitest and a config (none exists yet).
- [x] Unit tests for: payment service and proxy routes, upload service (chunking, retries, confirm), event and media mapping. 53 tests in 6 files, all passing.
- [x] Check each new test by breaking the code on purpose and confirming it fails. Seven deliberate breaks (extra proxy field, skipped validation, retry count, chunk slice, image mapping, duplicate status, event id mismatch). Each made a test fail; the code was restored after each.

Docs:
- [x] Update `.agents/AGENTS.md`, `TECHNICAL_FLOW_DOCUMENT.md`, `API_INTEGRATION_SPECIFICATION.md`, `MOCK_API_GUIDE.md` and `README.md` for: server-side payments, guest PIN, camelCase wire format, env variables, and the removed files.

---

## 4. Known gaps outside this plan

| Gap | Why it matters | Suggested next step |
|---|---|---|
| Supabase Realtime policy allows public reads on `media` | Anyone with the anon key can read media rows for any event, which undoes the guest access rules. | Restrict the policy, or drop Realtime and poll the API. |
| `test_uploads`, `test_downloads`, `tests/workers` hang locally | MinIO cannot be pulled here, so upload and storage paths are not tested end to end. | Run them where MinIO or R2 is available, then rewrite stale cases. |
| `test_moderation` needs AWS | Moderation is not covered locally. | Mock the Rekognition client. |
| Stale tests in `test_events`, `test_guests`, `test_albums` | 8 failures that predate this work. | Separate cleanup task. |
| Plan prices (basic 599, premium 999) and add-on prices (50, 100) | Taken from the UI as placeholders and not confirmed by you. | Confirm real prices in `src/core/plans.py`. |
| Face search accuracy | Tested only with mocked embeddings. | Try with real photos and tune `FACE_MATCH_MAX_DISTANCE`. |

---

## 5. Behaviour changes to tell users and QA

- The create-event wizard no longer activates an event. It stays `pending` until the payment is verified.
- Guests must enter the event PIN when one is set. Wrong PINs are throttled.
- Photos appear in the gallery only after processing finishes. Until then they show as "Processing".
- Guests must be registered for an event to see its gallery, albums or downloads.
- Hosts can no longer change `status` or `plan` through the event update call.

---

## 6. Validation checklist

API (`Yaadein-api`):
```powershell
$env:PYTHONPATH="."; $env:PYTHONDONTWRITEBYTECODE="1"
.venv\Scripts\python.exe -m pytest tests/api/test_guest_access.py tests/api/test_payments.py -q
.venv\Scripts\python.exe -m ruff check src
.venv\Scripts\python.exe -m mypy src
```
Current result: 55 and 29 tests pass. `ruff` and `mypy` report only the errors that existed before (2 in ruff, 5 in mypy).

UI (`yaadein-ui`):
```powershell
pnpm.cmd exec tsc --noEmit
pnpm.cmd exec eslint src
$env:NEXT_PUBLIC_SUPABASE_URL="..."; $env:NEXT_PUBLIC_SUPABASE_ANON_KEY="..."; $env:NEXT_PUBLIC_API_BASE_URL="..."
pnpm.cmd build
```
Current result: `tsc` clean, ESLint 0 errors and 35 warnings, `pnpm test` 53 passed, `pnpm build` succeeds.

Housekeeping: after running API tests, restore any tracked `.pyc` files with
`git ls-files -m | Where-Object { $_ -like '*.pyc' } | ForEach-Object { git checkout -- $_ }`.
