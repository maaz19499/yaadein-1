# Yaadein UI

Next.js 16 (App Router) frontend for Yaadein, an event photo and video sharing platform. It talks to the FastAPI backend in `../Yaadein-api` and uses Supabase only for sign-in and live gallery updates.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

`src/env.ts` checks these on startup and throws if one is missing or malformed.

| Variable | Used by | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser and server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser and server | Supabase anon key |
| `NEXT_PUBLIC_API_BASE_URL` | browser and server | Base URL of the FastAPI backend |
| `NEXT_PUBLIC_USE_MOCK_API` | browser | Optional. `true` serves events from in-memory mocks (see `MOCK_API_GUIDE.md`) |

### Razorpay keys are not set here

Payments run on the API. `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` belong in the API's environment (`Yaadein-api/src/config.py`). The UI gets the public key id in the response to `POST /api/v1/payments/orders`. `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are no longer read by the UI, so they can be removed from `.env.local` and from Vercel.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` | Production build |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm exec tsc --noEmit` | Type check |

## How payments work

1. The wizard creates the event (`pending`) through the API.
2. `Step1ChoosePlan` calls `POST /api/payment/create-order` with only `eventId`, `plan` and `addOnIds`. This Next.js route relays it to `POST /api/v1/payments/orders` with the user's token. The API prices the order from `src/core/plans.py`.
3. Razorpay Checkout opens with the order id and key id the API returned.
4. On success the UI calls `POST /api/payment/verify` with the three Razorpay fields. The API checks the signature and activates the event.
5. The UI treats payment as complete only when `eventStatus === "active"` in the response.

The UI never sends an amount and never marks an event active itself.

## Guest access

- An event can have a PIN. `GuestAuthGate` shows a PIN field when the event reports `hasPin`.
- Face search needs explicit consent (`ConsentBanner`).
- After joining, the browser keeps the guest session through `src/lib/storage.ts`. API calls send it as `X-Event-ID` and `X-Guest-Session-ID`.
- Wrong PINs are rate limited by the API (HTTP 429).

## API format

The API sends and accepts camelCase JSON. Mappers live in `src/lib/api/events.service.ts` and `src/lib/api/media.mapper.ts`. The API stores media type `image`; the UI calls it `photo`.

## Project layout

```
src/app/            routes and Next.js API routes (payment proxies)
src/components/     atoms, molecules, organisms
src/lib/api/        one service module per domain; components never call fetch directly
src/lib/logger.ts   the only place allowed to use console
src/lib/storage.ts  typed access to the saved guest session
src/lib/payment/    server-side helper that relays payment calls to the API
```

## Tests

`pnpm test` runs Vitest. Current coverage: payment service and proxy routes, upload service (chunking, retries, confirm), event and media mappers, guest session storage. There are no component or end-to-end tests yet.
