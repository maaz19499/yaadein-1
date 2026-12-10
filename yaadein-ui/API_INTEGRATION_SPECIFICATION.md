# Yaadein API Integration Specification

**Version:** 1.0  
**Last Updated:** 2026-07-31  
**Base URL:** `${NEXT_PUBLIC_API_BASE_URL}` (configured via environment variables)

---

## Table of Contents

1. [Authentication & Authorization](#1-authentication--authorization)
2. [API Endpoint Inventory](#2-api-endpoint-inventory)
3. [Request & Response Specifications](#3-request--response-specifications)
4. [Data Models & Schemas](#4-data-models--schemas)
5. [Error Handling](#5-error-handling)
6. [API Call Sequencing](#6-api-call-sequencing)
7. [Rate Limiting & Performance](#7-rate-limiting--performance)
8. [Sample Requests & Responses](#8-sample-requests--responses)
9. [Integration Testing Scenarios](#9-integration-testing-scenarios)

---

## 1. Authentication & Authorization

### Authentication Mechanism
- **Type:** JWT (JSON Web Token) via Supabase Auth
- **Token Format:** Bearer token
- **Token Placement:** `Authorization` header
- **Session Management:** Supabase session-based authentication

### Authentication Headers

```typescript
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Guest Authentication Headers

For guest uploads and public access:

```typescript
X-Event-ID: <event_id>
X-Guest-Session-ID: <guest_session_id>
Content-Type: application/json
```

### Authorization Scopes

| Scope | Description | Required For |
|-------|-------------|--------------|
| `authenticated` | Authenticated user access | Event creation, management, dashboard |
| `guest` | Guest session access | Photo uploads, gallery viewing |
| `public` | Public access | Event details by slug, public galleries |

### Session Management

- **Access Token Retrieval:** Via Supabase `getSession()` method
- **Token Refresh:** Automatic via Supabase client
- **Unauthorized Handling:** Automatic redirect to `/login` on 401 responses
- **Guest Sessions:** Stored in browser storage with `guest_session_id`

---

## 2. API Endpoint Inventory

### 2.1 Events API

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/events` | POST | Yes | Create a new event |
| `/api/v1/events` | GET | Yes | List all user's events |
| `/api/v1/events/{eventId}` | GET | Yes | Get event details by ID |
| `/api/v1/events/{eventId}` | PUT | Yes | Update event details |
| `/api/v1/events/slug/{slug}` | GET | No | Get public event details by slug |
| `/api/v1/events/{eventId}/guests` | POST | No | Register guest for event |
| `/api/v1/events/{eventId}/albums` | GET | No | Get event albums |
| `/api/v1/events/{eventId}/albums/{albumId}` | GET | No | Get media in specific album |

### 2.2 Media & Upload API

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/v1/uploads/presign` | POST | Guest/Auth | Request presigned upload URLs |
| `/api/v1/media/confirm` | POST | Guest/Auth | Confirm upload completion |
| `<presigned_url>` | PUT | No | Upload file chunk to R2 storage |

### 2.3 Authentication API

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/auth/profile` | GET | Yes | Get user profile |
| `/auth/profile` | PATCH | Yes | Update user profile |

### 2.4 Payment API (Next.js Routes)

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| `/api/payment/create-order` | POST | Yes | Create Razorpay order |
| `/api/payment/verify` | POST | Yes | Verify payment signature |
| `/api/v1/payments/webhook` (API) | POST | No (signature) | Razorpay webhook handler |

---

## 3. Request & Response Specifications

### 3.1 Create Event

**Endpoint:** `POST /api/v1/events`

**Authentication:** Required (Bearer token)

**Request Headers:**
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```typescript
{
  "name": string,                    // Required: Event display name (3-100 chars)
  "type": string,                    // Optional: "wedding" | "birthday" | "graduation" | "corporate" | "engagement" | "other"
  "date": string,                    // Required: ISO 8601 datetime, must be today or future
  "city": string,                    // Required: City name (min 2 chars)
  "plan": string,                    // Required: "basic" | "premium" ("pro" is an alias)
  "guestPin": string,                // Required: 4-digit numeric PIN for guest uploads
  "enableFaceSearch": boolean        // Optional: Enable face search feature (default: false)
}
```

**Validation Rules:**
- `name`: 3-100 characters, used to auto-generate slug
- `type`: Optional enum value
- `date`: ISO 8601 format, cannot be in the past
- `city`: Minimum 2 characters
- `plan`: Must be "basic" or "premium" ("pro" is accepted and stored as "premium")
- `guestPin`: Exactly 4 digits, numeric only
- `enableFaceSearch`: Boolean, only available for the premium plan

**Success Response (201 Created):**
```typescript
{
  "id": string,                      // UUID - Event identifier
  "slug": string,                    // Auto-generated from name (lowercase, hyphenated)
  "name": string,                    // Event display name
  "type": string,                    // Event type if provided
  "date": string,                    // ISO 8601 timestamp
  "city": string,                    // City name
  "plan": string | null,             // Plan tier: "basic" | "premium" | null (null until payment)
  "status": string,                  // "pending" (awaiting payment) | "active" | "expired" | "archived"
  "guestPin": string,                // 4-digit PIN for guest access
  "enableFaceSearch": boolean,       // Face search enabled flag
  "face_search_enabled": boolean,    // Backend field name (same as enableFaceSearch)
  "is_wedding": boolean,             // True if type === "wedding"
  "created_at": string,              // ISO 8601 timestamp
  "host_id": string | null,          // User ID of event creator
  "storage_expires_at": string | null,  // Storage expiration based on plan
  "upload_expires_at": string | null,   // Upload window expiration based on plan
  "face_clustered": boolean,         // Face clustering completion status
  "photoCount": number,              // Total photos uploaded (0 initially)
  "videoCount": number,              // Total videos uploaded (0 initially)
  "guestCount": number,              // Total registered guests (0 initially)
  "expiresAt": string,               // Event expiration timestamp
  "shareUrl": string                 // Public sharing URL: `/e/{slug}`
}
```

**Error Responses:**
- `400 Bad Request`: Invalid request payload, validation errors (date in past, invalid PIN format, etc.)
- `401 Unauthorized`: Missing or invalid authentication token
- `409 Conflict`: Event name generates duplicate slug
- `500 Internal Server Error`: Server error

**Notes:**
- Event is created with `status: "pending"` initially
- Slug is auto-generated from name (lowercase, spaces to hyphens, special chars removed)
- Plan determines storage limits and feature availability
- Event becomes `status: "active"` after successful payment

---

### 3.2 Get Event by Slug (Public)

**Endpoint:** `GET /api/v1/events/slug/{slug}`

**Authentication:** Not required (public endpoint)

**Path Parameters:**
- `slug` (string, required): Event slug identifier

**Success Response (200 OK):**
```typescript
{
  "id": string,
  "slug": string,
  "plan": string | null,
  "face_search_enabled": boolean,
  "is_wedding": boolean
}
```

**Error Responses:**
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

---

### 3.3 List User Events

**Endpoint:** `GET /api/v1/events`

**Authentication:** Required (Bearer token)

**Request Headers:**
```http
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**
```typescript
[
  {
    "id": string,
    "slug": string,
    "plan": string | null,
    "face_search_enabled": boolean,
    "is_wedding": boolean,
    "created_at": string,
    "host_id": string | null,
    "status" : string // "active","pending","expired"
    "storage_expires_at": string | null,
    "upload_expires_at": string | null,
    "face_clustered": boolean
  }
]
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid authentication
- `500 Internal Server Error`: Server error

---

### 3.4 Update Event

**Endpoint:** `PUT /api/v1/events/{eventId}`

**Authentication:** Required (Bearer token)

**Path Parameters:**
- `eventId` (string, required): Event UUID

**Request Headers:**
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```typescript
{
  "name": string,                    // Optional: Update event name
  "type": string,                    // Optional: Update event type
  "date": string,                    // Optional: Update event date (ISO 8601)
  "city": string,                    // Optional: Update city
  "slug": string,                    // Optional: Update slug
  "status": string,                  // Optional: Update status ("pending" | "active" | "expired" | "archived")
  "enableFaceSearch": boolean,       // Optional: Update face search setting
  "isWedding": boolean,              // Optional: Update wedding flag
  "guestPin": string                 // Optional: Update guest PIN
}
```

**Use Cases:**
- **After Payment Success**: Update `status` from "pending" to "active"
- **Edit Event Details**: Update name, date, city before event starts
- **Change Settings**: Toggle face search, update PIN

**Success Response (200 OK):**
```typescript
{
  "id": string,
  "slug": string,
  "name": string,
  "type": string,
  "date": string,
  "city": string,
  "plan": string | null,
  "status": string,
  "guestPin": string,
  "enableFaceSearch": boolean,
  "face_search_enabled": boolean,
  "is_wedding": boolean,
  "created_at": string,
  "host_id": string | null,
  "storage_expires_at": string | null,
  "upload_expires_at": string | null,
  "face_clustered": boolean,
  "photoCount": number,
  "videoCount": number,
  "guestCount": number,
  "expiresAt": string,
  "shareUrl": string
}
```

**Error Responses:**
- `400 Bad Request`: Invalid request payload, validation errors
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Not authorized to update this event (not the host)
- `404 Not Found`: Event not found
- `409 Conflict`: New slug already exists
- `500 Internal Server Error`: Server error

**Notes:**
- Only event host can update event details
- Status transitions: pending → active (after payment) → expired (after retention period)
- Cannot update event if status is "expired" or "archived"

---

### 3.5 Register Guest

**Endpoint:** `POST /api/v1/events/{eventId}/guests`

**Authentication:** Not required (public endpoint, but requires guest PIN)

**Path Parameters:**
- `eventId` (string, required): Event UUID

**Request Body:**
```typescript
{
  "guest_session_id": string,        // Required: Client-generated UUID for guest session
  "name": string,                    // Required: Guest name (1-100 chars)
  "phone": string | null,            // Optional: Guest phone number
  "face_search_consent": boolean,    // Required: Consent for face search feature
  "pin": string                      // Required: 4-digit event PIN for verification
}
```

**Validation Rules:**
- `guest_session_id`: UUID v4 format, generated client-side
- `name`: 1-100 characters, displayed in UI
- `phone`: Valid phone format if provided (optional)
- `face_search_consent`: Boolean, required even if face search disabled
- `pin`: Must match event's `guestPin` (4 digits)


---

### 3.6 Request Presigned Upload URLs

**Endpoint:** `POST /api/v1/uploads/presign`

**Authentication:** Guest session OR Bearer token

**Request Headers:**
```http
X-Event-ID: <event_id>                      // Required: Event UUID
X-Guest-Session-ID: <guest_session_id>      // Required for guest uploads
Authorization: Bearer <access_token>         // Required for authenticated uploads (alternative to guest)
Content-Type: application/json
```

**Request Body:**
```typescript
{
  "event_id": string,                // Required: Event UUID (matches X-Event-ID header)
  "files": [
    {
      "client_file_id": string,      // Required: Unique client-side ID (format: "{index}-{filename}-{timestamp}")
      "file_name": string,           // Required: Original filename with extension
      "file_size_bytes": number,     // Required: File size in bytes
      "mime_type": string,           // Required: MIME type (e.g., "image/jpeg", "video/mp4")
      "checksum": string | null      // Optional: File checksum for integrity verification
    }
  ]
}
```

**Validation Rules:**
- `event_id`: Valid UUID, must match header
- `files`: Array with 1-50 files per request
- `file_size_bytes`: 1 byte to 524,288,000 bytes (500MB)
- `mime_type`: Must be supported image or video type
- `client_file_id`: Unique per upload session

**Success Response (200 OK):**
```typescript
{
  "files": [
    {
      "client_file_id": string,           // Matches request
      "r2_upload_id": string | null,      // Multipart upload ID (for files >8MB)
      "r2_object_key": string,            // R2 storage key path
      "idempotency_key": string,          // UUID for confirming upload
      "chunk_size_bytes": number | null,  // Chunk size (8MB default, null for single-part)
      "chunks": [
        {
          "part_number": number,          // 1-indexed part number
          "url": string                   // Presigned URL for this chunk (valid 1 hour)
        }
      ]
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request`: Invalid payload, unsupported file type, file too large
- `401 Unauthorized`: Missing or invalid guest session/auth token
- `403 Forbidden`: Event upload window expired, plan storage limit reached
- `404 Not Found`: Event not found
- `413 Payload Too Large`: File exceeds plan limits
- `500 Internal Server Error`: Server error

**Upload Strategy:**
- Files ≤8MB: Single chunk upload
- Files >8MB: Multipart upload with 8MB chunks
- Max 4 concurrent uploads client-side
- Each chunk retries up to 5 times with exponential backoff

**Frontend Implementation:**
```typescript
// From upload.service.ts
const request = {
  eventId: event.id,
  files: files.map((file, index) => ({
    clientFileId: `${index}-${file.name}-${file.lastModified}`,
    fileName: file.name,
    fileSizeBytes: file.size,
    mimeType: file.type,
    checksum: null
  }))
};

const { files: uploads } = await mediaService.requestPresignedUrls(
  request, 
  eventId, 
  guestSessionId
);
```

---

### 3.7 Confirm Upload

**Endpoint:** `POST /api/v1/media/confirm`

**Authentication:** Guest session OR Bearer token

**Request Headers:**
```http
X-Event-ID: <event_id>
X-Guest-Session-ID: <guest_session_id>      // For guest uploads
Authorization: Bearer <access_token>         // For authenticated uploads
Content-Type: application/json
```

**Request Body:**
```typescript
{
  "event_id": string,                // Required: Event UUID
  "idempotency_key": string,         // Required: From presign response
  "r2_object_key": string,           // Required: Storage key from presign
  "r2_upload_id": string | null      // Required for multipart uploads, null for single-part
}
```

**Success Response (200 OK):**
```typescript
{
  "status": "success",
  "message": "Upload confirmed successfully"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid payload, missing required fields
- `401 Unauthorized`: Missing or invalid authentication
- `404 Not Found`: Upload not found, event not found
- `409 Conflict`: Upload already confirmed (idempotency check)
- `500 Internal Server Error`: Server error

**Backend Processing After Confirmation:**
1. Validates all chunks uploaded successfully
2. Creates media record with status "processing"
3. Triggers async processing pipeline:
   - Generate thumbnails
   - Extract metadata (dimensions, duration)
   - Face detection (if enabled)
   - Update media status to "ready"

**Frontend Flow:**
```typescript
// After all chunks uploaded
await mediaService.confirmUpload({
  eventId,
  idempotencyKey: upload.idempotencyKey,
  r2ObjectKey: upload.r2ObjectKey,
  r2UploadId: upload.r2UploadId
}, eventId, guestSessionId);
```

---

### 3.8 Get Event Albums

**Endpoint:** `GET /api/v1/events/{eventId}/albums`

**Authentication:** Not required (public endpoint)

**Path Parameters:**
- `eventId` (string, required): Event UUID

**Success Response (200 OK):**
```typescript
[
  {
    "id": string,                    // Album UUID
    "name": string,                  // Album name (e.g., "Ceremony", "Reception")
    "emoji": string,                 // Album emoji icon (optional, client-side default: "📁")
    "media_count": number            // Total media in album
  }
]
```

**Error Responses:**
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

**Notes:**
- Returns empty array if no albums created
- Albums can be auto-generated or manually created by host
- Frontend maps `media_count` to `mediaCount` for consistency

---

### 3.9 Get Album Media

**Endpoint:** `GET /api/v1/events/{eventId}/albums/{albumId}`

**Authentication:** Not required (public endpoint)

**Path Parameters:**
- `eventId` (string, required): Event UUID
- `albumId` (string, required): Album UUID

**Query Parameters:**
- `limit` (number, optional): Max results per page (default: 50, max: 100)
- `cursor` (string, optional): Pagination cursor from previous response

**Success Response (200 OK):**
```typescript
{
  "media": [
    {
      "id": string,                    // Media UUID
      "event_id": string,              // Event UUID
      "uploaded_by": string | null,    // User ID (for authenticated uploads)
      "guest_session_id": string | null, // Guest session ID (for guest uploads)
      "type": string,                  // "photo" | "video"
      "r2_object_key": string,         // R2 storage key
      "status": string,                // "uploading" | "processing" | "ready" | "rejected" | "error"
      "file_size_bytes": number,       // File size in bytes
      "mime_type": string,             // MIME type
      "width": number | null,          // Image/video width in pixels
      "height": number | null,         // Image/video height in pixels
      "duration": number | null,       // Video duration in seconds
      "thumbnail_url": string | null,  // Thumbnail URL (CDN)
      "created_at": string             // ISO 8601 timestamp
    }
  ],
  "next_cursor": string | null,        // Cursor for next page (null if last page)
  "total_count": number                // Total media in album
}
```

**Error Responses:**
- `404 Not Found`: Event or album not found
- `500 Internal Server Error`: Server error

**Frontend Mapping:**
```typescript
// Frontend expects camelCase
const mappedMedia = media.map(m => ({
  id: m.id,
  eventId: m.event_id,
  uploadedBy: m.uploaded_by,
  guestSessionId: m.guest_session_id,
  url: m.thumbnail_url ?? m.r2_object_key,
  thumbnailUrl: m.thumbnail_url ?? m.r2_object_key,
  type: m.type,
  status: m.status,
  sizeBytes: m.file_size_bytes,
  mimeType: m.mime_type,
  width: m.width,
  height: m.height,
  duration: m.duration,
  albumIds: [],
  r2ObjectKey: m.r2_object_key,
  createdAt: m.created_at
}));
```

---

### 3.10 Create Payment Order

**Endpoint:** `POST /api/payment/create-order` (Next.js route, relays to `POST /api/v1/payments/orders`)

**Authentication:** Required. The route reads the signed-in user's session and sends it to the API as a Bearer token. A signed-out request gets `401` from the route without calling the API.

**Request Body:**
```typescript
{
  "eventId": string,                 // Required: UUID of the event (must be status "pending")
  "plan": string,                    // Required by the route: "basic" | "premium" ("pro" is accepted as an alias)
  "addOnIds": string[]               // Optional: e.g. "qr_2_days", "qr_5_days"
}
```

The route forwards only these three fields. **The client never sends an amount, currency or user id.** The API prices the order from `src/core/plans.py`:

| Item | Price |
|---|---|
| `basic` plan | ₹599 (59900 paise) |
| `premium` plan | ₹999 (99900 paise) |
| `qr_2_days` add-on | ₹50 (+2 upload days) |
| `qr_5_days` add-on | ₹100 (+5 upload days) |

The API stores the chosen plan on the event at this step, because the event is created before the host picks a plan at checkout.

**Success Response (201 Created):**
```typescript
{
  "paymentId": string,               // Yaadein payment record id
  "orderId": string,                 // Razorpay order id
  "amountPaise": number,             // Plan price plus add-ons, decided by the API
  "currency": string,                // "INR"
  "keyId": string                    // Razorpay public key id for Checkout
}
```

**Error Responses:**
- `400 Bad Request`: `eventId` or `plan` missing (from the Next.js route); unknown plan or add-on; plan that cannot be bought online
- `401 Unauthorized`: Not signed in
- `403 Forbidden`: Caller is not the event's host or an admin
- `404 Not Found`: Event does not exist
- `409 Conflict`: Event is not `pending`, so it does not need payment
- `502 Bad Gateway`: Razorpay failed to create the order, or the Next.js route could not reach the API
- `503 Service Unavailable`: Razorpay keys are not configured on the API

**Frontend Flow:**
```typescript
import { paymentsService } from '@/lib/api/payments.service';

const order = await paymentsService.createOrder({ eventId, plan, addOnIds });
// Open Razorpay Checkout with order.orderId and order.keyId
```

---

### 3.11 Verify Payment

**Endpoint:** `POST /api/payment/verify` (Next.js route, relays to `POST /api/v1/payments/verify`)

**Authentication:** Required, same as 3.10.

**Request Body:**
```typescript
{
  "razorpayOrderId": string,         // Required
  "razorpayPaymentId": string,       // Required
  "razorpaySignature": string        // Required
}
```

The route forwards only these three fields. The API finds the payment by order id, so the client sends no event id, plan or amount.

**Signature Verification:** The API checks the Razorpay signature for the order and payment ids with its secret. Nothing is activated unless it matches.

**Success Response (200 OK):**
```typescript
{
  "id": string,                      // Payment id
  "userId": string | null,
  "eventId": string | null,
  "plan": string | null,
  "amount": number | null,           // Rupees (not paise)
  "status": string | null,           // "success" after verification
  "orderId": string | null,
  "razorpayPaymentId": string | null,
  "addOnIds": string[] | null,
  "createdAt": string,
  "eventStatus": string | null       // "active" once the payment has taken effect
}
```

**Error Responses:**
- `400 Bad Request`: A required field is missing (from the Next.js route) or the signature is invalid
- `401 Unauthorized`: Not signed in
- `403 Forbidden`: The payment belongs to another user (admins are exempt)
- `404 Not Found`: No payment for this order id
- `409 Conflict`: The payment was refunded
- `502 Bad Gateway`: The Next.js route could not reach the API
- `503 Service Unavailable`: Razorpay keys are not configured on the API

**What the API does after a valid signature:** it marks the payment `success`, and for its event sets `status` to `active`, `storage_expires_at` to now plus the plan's storage days, and `upload_expires_at` to now plus the plan's upload days plus any add-on days. The call is idempotent: verifying the same payment twice changes nothing.

**Frontend Flow:**
```typescript
const verified = await paymentsService.verify({
  razorpayOrderId: response.razorpay_order_id,
  razorpayPaymentId: response.razorpay_payment_id,
  razorpaySignature: response.razorpay_signature,
});

if (verified.eventStatus === 'active') {
  // Continue to the share QR step.
}
// The UI never calls updateEvent to set status: only the API activates an event.
```

### 3.11a Payment Webhook

`POST /api/v1/payments/webhook` on the API receives Razorpay's server-to-server events. It is authenticated by the `X-Razorpay-Signature` header and `RAZORPAY_WEBHOOK_SECRET`. It handles `payment.captured` (activates the event, same as verify) and `payment.failed` (marks a pending payment `failed`) and ignores other events. This covers a host who pays but closes the tab before verify runs.

Point the Razorpay dashboard's webhook at the API. The old Next.js route `/api/webhooks/payment` has been removed.

---

### 3.12 Get User Profile

**Endpoint:** `GET /auth/profile`

**Authentication:** Required (Bearer token)

**Request Headers:**
```http
Authorization: Bearer <access_token>
```

**Success Response (200 OK):**
```typescript
{
  "id": string,                      // User UUID
  "email": string,                   // User email
  "name": string,                    // Display name
  "avatarUrl": string | undefined,   // Avatar image URL
  "plan": string,                    // Current subscription tier
  "eventsCreated": number            // Total events created by user
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid authentication
- `404 Not Found`: User profile not found
- `500 Internal Server Error`: Server error

---

### 3.13 Update User Profile

**Endpoint:** `PATCH /auth/profile`

**Authentication:** Required (Bearer token)

**Request Headers:**
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```typescript
{
  "name": string | undefined,        // Optional: Update display name
  "avatarUrl": string | undefined    // Optional: Update avatar URL
}
```

**Success Response (200 OK):**
```typescript
{
  "id": string,
  "email": string,
  "name": string,
  "avatarUrl": string | undefined,
  "plan": string,
  "eventsCreated": number
}
```

**Error Responses:**
- `400 Bad Request`: Invalid request payload
- `401 Unauthorized`: Missing or invalid authentication
- `404 Not Found`: User profile not found
- `500 Internal Server Error`: Server error

---

## 4. Data Models & Schemas

### 4.1 Event Model (Frontend Interface)

```typescript
interface Event {
  id: string;                        // UUID, Primary key
  slug: string;                      // URL-friendly identifier (auto-generated from name)
  name: string;                      // Display name (from create form)
  type?: EventType;                  // Event category
  date: string;                      // ISO 8601 timestamp (from create form)
  city: string;                      // Event location (from create form)
  coverPhotoUrl?: string;            // Cover image URL (optional)
  status: EventStatus;               // Lifecycle status
  plan: PlanTier | null;             // Subscription tier (null until payment)
  photoCount: number;                // Total photos uploaded
  videoCount: number;                // Total videos uploaded
  guestCount: number;                // Total registered guests
  expiresAt: string;                 // Event expiration timestamp
  createdAt: string;                 // ISO 8601 timestamp
  enableFaceSearch: boolean;         // Face search feature flag
  shareUrl?: string;                 // Public sharing URL: `/e/{slug}`
  guestPin?: string;                 // 4-digit PIN for guest access
  hostId?: string | null;            // User ID of event creator
  storageExpiresAt?: string | null;  // Storage expiration (based on plan)
  uploadExpiresAt?: string | null;   // Upload window expiration (based on plan)
  faceClustered?: boolean;           // Face clustering completion flag
  isWedding?: boolean;               // True if type === "wedding"
}

type EventType = 'wedding' | 'birthday' | 'graduation' | 'corporate' | 'engagement' | 'other';
type EventStatus = 'active' | 'expired' | 'archived' | 'pending';
type PlanTier = 'basic' | 'premium';
```

**Backend Field Mapping:**
- Frontend `enableFaceSearch` ↔ Backend `face_search_enabled`
- Frontend `isWedding` ↔ Backend `is_wedding`
- Frontend `createdAt` ↔ Backend `created_at`
- Frontend `hostId` ↔ Backend `host_id`
- Frontend `storageExpiresAt` ↔ Backend `storage_expires_at`
- Frontend `uploadExpiresAt` ↔ Backend `upload_expires_at`
- Frontend `faceClustered` ↔ Backend `face_clustered`

**Status Lifecycle:**
1. `pending`: Event created, awaiting payment
2. `active`: Payment completed, event live
3. `expired`: Past retention period
4. `archived`: Manually archived by host

---

## 5. Error Handling

### 5.1 Error Response Format

All API errors follow this structure:

```typescript
{
  "success": false,
  "error": string,                   // Error type/code
  "message": string,                 // Human-readable message
  "data"?: unknown                   // Optional: Additional context
}
```

### 5.2 Client-Side Error Handling (from client.ts)

```typescript
class ApiError extends Error {
  constructor(
    public message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Automatic 401 handling
if (response.status === 401) {
  if (redirectOnUnauthorized && typeof window !== 'undefined') {
    window.location.href = '/login';
  }
  throw new ApiError('Unauthorized', 401);
}

// Generic error handling
if (!response.ok) {
  let errorData;
  try {
    errorData = await response.json();
  } catch (e) {
    errorData = await response.text();
  }
  throw new ApiError(
    errorData?.message || response.statusText || 'API request failed',
    response.status,
    errorData
  );
}
```

---

## 6. API Call Sequencing

### 6.1 Complete Event Creation & Payment Flow

**Step-by-Step Sequence:**

1. **User Authentication** (Supabase)
   - User logs in/signs up
   - Supabase provides JWT access token
   - Token stored in session

2. **Fill Event Details** (Step 0)
   - User fills: name, type, date, city, galleryTitle, guestPin
   - Frontend validates with Zod schema
   - Date must be today or future
   - PIN must be exactly 4 digits

3. **Create Event** (Step 0 → Step 1 transition)
   ```
   POST /api/v1/events
   Body: { name, type, date, city, plan: "basic", guestPin, enableFaceSearch: false }
   Response: { id, slug, status: "pending", ... }
   ```
   - Event created with status "pending"
   - Event ID stored in component state
   - User proceeds to plan selection

4. **Select Plan** (Step 1)
   - User chooses Basic (₹599) or Premium (₹999), plus optional QR add-ons
   - Form updates plan field

5. **Create Payment Order** (Step 1)
   ```
   POST /api/payment/create-order      (relays to POST /api/v1/payments/orders)
   Body: { eventId, plan, addOnIds }
   Response: { paymentId, orderId, amountPaise, currency, keyId }
   ```
   - The API decides the amount. The client sends none.

6. **Process Payment** (Razorpay Checkout)
   - Frontend opens the Razorpay modal with `orderId` and `keyId`
   - User completes payment
   - Razorpay returns: order_id, payment_id, signature

7. **Verify Payment** (Step 1)
   ```
   POST /api/payment/verify            (relays to POST /api/v1/payments/verify)
   Body: { razorpayOrderId, razorpayPaymentId, razorpaySignature }
   Response: { id, status: "success", eventStatus: "active", ... }
   ```
   - The API verifies the signature, marks the payment `success` and activates the event
   - Plan, `status: "active"` and the expiry dates are all set by the API in this one call

8. **Continue to QR step** (Step 1 -> Step 2 transition)
   - Proceed only when `eventStatus === "active"`
   - The UI does not call `PUT /api/v1/events/{id}` to set the status
9. **Display QR Code** (Step 2)
   - Generate QR from shareUrl: `/e/{slug}`
   - Show WhatsApp share link
   - Event creation complete

**Dependencies:**
- Step 3 requires Step 2 validation
- Step 5 requires event ID from Step 3
- Step 7 requires the order ID from Step 5 and the payment details from Step 6
- Step 8 requires `eventStatus: "active"` from Step 7

---

### 6.2 Guest Upload Flow

**Step-by-Step Sequence:**

1. **Access Event Page** (Public)
   ```
   GET /api/v1/events/slug/{slug}
   Response: { id, slug, plan, face_search_enabled, is_wedding }
   ```

2. **Check Guest Session** (Client-side)
   - Check localStorage: `yaadein_guest_auth_{eventId}`
   - If exists and valid, skip to Step 4
   - If not, show PIN entry modal

3. **Register Guest** (GuestAuthGate)
   ```
   POST /api/v1/events/{eventId}/guests
   Body: { guest_session_id: UUID, name, phone, face_search_consent, pin }
   Response: { status: "success", guest: { guest_session_id, name, face_search_consent } }
   ```
   - Generate UUID client-side
   - Store in localStorage
   - Redirect to upload screen

4. **Select Files** (GuestUploadScreen)
   - User selects photos/videos
   - Frontend validates file types and sizes
   - Creates preview thumbnails

5. **Request Presigned URLs**
   ```
   POST /api/v1/uploads/presign
   Headers: { X-Event-ID, X-Guest-Session-ID }
   Body: { event_id, files: [{ client_file_id, file_name, file_size_bytes, mime_type }] }
   Response: { files: [{ client_file_id, r2_object_key, idempotency_key, chunks: [{ part_number, url }] }] }
   ```

6. **Upload File Chunks** (Parallel, max 4 concurrent)
   ```
   PUT <presigned_url>
   Body: Binary chunk data
   Response: 200 OK
   ```
   - Upload each chunk to R2
   - Retry failed chunks (max 5 attempts)
   - Update progress bar per file

7. **Confirm Upload** (Per file)
   ```
   POST /api/v1/media/confirm
   Headers: { X-Event-ID, X-Guest-Session-ID }
   Body: { event_id, idempotency_key, r2_object_key, r2_upload_id }
   Response: { status: "success" }
   ```

8. **Backend Processing** (Async)
   - Generate thumbnails
   - Extract metadata
   - Face detection (if enabled)
   - Update media status to "ready"

9. **View Gallery**
   - Redirect to `/e/{slug}/gallery`
   - Real-time updates via Supabase Realtime

**Concurrent Upload Strategy:**
- Max 4 files uploading simultaneously
- Queue remaining files
- Each file: max 5 retry attempts per chunk
- Exponential backoff: 1s, 2s, 4s, 8s, 16s

---

## 7. Rate Limiting & Performance

### 7.1 Upload Performance Configuration

**From upload.service.ts:**
```typescript
const CHUNK_SIZE = 8 * 1024 * 1024;        // 8MB chunks
const MAX_CONCURRENT_UPLOADS = 4;          // 4 files at once
const MAX_CHUNK_RETRIES = 5;               // 5 retry attempts
```

**Retry Strategy:**
```typescript
async function uploadChunkWithRetry(url: string, chunk: Blob, attempt = 0) {
  try {
    const response = await fetch(url, {
      method: 'PUT',
      body: chunk,
      headers: { 'Content-Type': 'application/octet-stream' }
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
  } catch (error) {
    if (attempt >= MAX_CHUNK_RETRIES - 1) throw error;
    const delayMs = Math.pow(2, attempt) * 1000; // Exponential backoff
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return uploadChunkWithRetry(url, chunk, attempt + 1);
  }
}
```

---

## 8. Sample Requests & Responses

### 8.1 Complete Event Creation Example

**Request:**
```http
POST /api/v1/events HTTP/1.1
Host: api.yaadein.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "Priya & Rahul's Wedding",
  "type": "wedding",
  "date": "2026-12-15T10:00:00.000Z",
  "city": "Mumbai",
  "plan": "pro",
  "guestPin": "1234",
  "enableFaceSearch": true
}
```

**Response:**
```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slug": "priya-rahuls-wedding",
  "name": "Priya & Rahul's Wedding",
  "type": "wedding",
  "date": "2026-12-15T10:00:00.000Z",
  "city": "Mumbai",
  "plan": null,
  "status": "pending",
  "guestPin": "1234",
  "enableFaceSearch": true,
  "face_search_enabled": true,
  "is_wedding": true,
  "created_at": "2026-07-31T13:00:00.000Z",
  "host_id": "123e4567-e89b-12d3-a456-426614174000",
  "storage_expires_at": null,
  "upload_expires_at": null,
  "face_clustered": false,
  "photoCount": 0,
  "videoCount": 0,
  "guestCount": 0,
  "expiresAt": "2026-07-31T13:00:00.000Z",
  "shareUrl": "/e/priya-rahuls-wedding"
}
```

---

### 8.2 Guest Registration Example

**Request:**
```http
POST /api/v1/events/550e8400-e29b-41d4-a716-446655440000/guests HTTP/1.1
Host: api.yaadein.com
Content-Type: application/json

{
  "guest_session_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "name": "Amit Kumar",
  "phone": "+919876543210",
  "face_search_consent": true,
  "pin": "1234"
}
```

**Response:**
```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "status": "success",
  "guest": {
    "guest_session_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "name": "Amit Kumar",
    "face_search_consent": true
  }
}
```

---

## 9. Integration Testing Scenarios

### 9.1 Event Creation with Payment Flow

**Test Case:** Complete event creation from form to active status

**Steps:**
1. POST `/api/v1/events` with valid payload
2. Verify response has `status: "pending"` and `plan: null`
3. POST `/api/payment/create-order` with `{ eventId, plan, addOnIds }`
4. Verify the response has `orderId`, `keyId` and an `amountPaise` the API chose
5. Simulate payment success (Razorpay test mode)
6. POST `/api/payment/verify` with the three Razorpay fields
7. Verify the response has `eventStatus: "active"`
8. GET `/api/v1/events/{id}` and verify `status: "active"` and `plan: "premium"` (the client makes no status update)
9. Repeat step 6 and verify nothing changes (verify is idempotent)

**Expected Result:**
- Event transitions from pending → active
- Plan updated from null → selected tier
- Storage/upload expiration dates set

---

### 9.2 Guest Upload with PIN Verification

**Test Case:** Guest uploads photos after PIN verification

**Steps:**
1. GET `/api/v1/events/slug/{slug}` to get event
2. POST `/api/v1/events/{id}/guests` with correct PIN
3. Verify guest session created
4. POST `/api/v1/uploads/presign` with guest session header
5. Verify presigned URLs returned
6. PUT to presigned URLs with file data
7. POST `/api/v1/media/confirm` for each file
8. Verify media records created with status "processing"

**Expected Result:**
- Guest authenticated with PIN
- Files uploaded successfully
- Media appears in gallery after processing

---

**Success Response (201 Created):**
```typescript
{
  "status": "success",
  "guest": {
    "guest_session_id": string,      // Same as request, used for subsequent uploads
    "name": string,                  // Guest name
    "face_search_consent": boolean   // Consent status
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid request payload, validation errors
- `401 Unauthorized`: Invalid PIN
- `403 Forbidden`: Event upload window expired
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

**Frontend Flow:**
1. User scans QR code → lands on `/e/{slug}`
2. GuestAuthGate component checks localStorage for existing session
3. If no session, shows PIN entry modal
4. On PIN submit, generates UUID for `guest_session_id`
5. Calls this endpoint with PIN
6. On success, stores `{ guestSessionId, name, faceSearchConsent }` in localStorage
7. Redirects to upload screen

**Notes:**
- Guest session stored in localStorage: `yaadein_guest_auth_{eventId}`
- Session persists across page reloads
- Used in `X-Guest-Session-ID` header for upload requests
- No backend session management - stateless guest authentication

---

ential backoff applied
5. Verify user-friendly error message displayed

**Expected Result:**
- Request retries automatically
- Exponential backoff delays applied
- User informed of retry attempts
- Eventually succeeds or shows final error

---

#### Test Case 12: Concurrent Upload Handling
**Scenario:** Upload multiple files simultaneously

**Prerequisites:**
- Guest is registered
- Multiple files selected (>4 files)

**Steps:**
1. Select 10 files for upload
2. Initiate upload process
3. Verify max 4 concurrent uploads
4. Verify remaining files queued
5. Verify all files complete successfully

**Expected Result:**
- Only 4 files upload concurrently
- Queue processes remaining files
- All uploads complete successfully
- Progress tracked for each file

---

### 9.6 Edge Case Tests

#### Test Case 13: Slug Sanitization
**Scenario:** Create event with special characters in name

**Prerequisites:**
- User is authenticated

**Steps:**
1. POST `/api/v1/events` with slug containing spaces and special chars
2. Verify slug is sanitized (lowercase, hyphens only)
3. Verify event created with sanitized slug

**Expected Result:**
- Slug automatically sanitized
- Event created successfully
- Slug follows naming conventions

---

#### Test Case 14: Empty Gallery
**Scenario:** View gallery with no media

**Prerequisites:**
- Event exists with no uploaded media

**Steps:**
1. GET `/api/v1/events/{eventId}/albums`
2. Verify empty array returned
3. Verify UI shows empty state message

**Expected Result:**
- API returns empty array
- No errors thrown
- UI displays appropriate empty state

---

#### Test Case 15: Partial Upload Failure
**Scenario:** Some chunks fail during multipart upload

**Prerequisites:**
- Large file selected for upload
- Network instability simulated

**Steps:**
1. Initiate multipart upload
2. Simulate failure on chunk 3 of 7
3. Verify chunk retry logic triggers
4. Verify upload completes after retries
5. Verify file integrity

**Expected Result:**
- Failed chunks retry automatically
- Upload completes successfully
- File integrity maintained
- No data corruption

---

### 9.7 Performance Tests

#### Test Case 16: Large Gallery Loading
**Scenario:** Load gallery with 1000+ photos

**Prerequisites:**
- Event has 1000+ photos uploaded

**Steps:**
1. GET `/api/v1/events/{eventId}/albums/{albumId}`
2. Measure response time
3. Verify pagination implemented
4. Verify thumbnails load efficiently

**Expected Result:**
- Response time < 2 seconds
- Pagination limits results
- Thumbnails lazy-loaded
- Smooth scrolling experience

---

#### Test Case 17: Concurrent Guest Uploads
**Scenario:** Multiple guests upload simultaneously

**Prerequisites:**
- 50 guests registered for event
- Each guest uploads 5 photos

**Steps:**
1. Simulate 50 concurrent upload sessions
2. Monitor server performance
3. Verify all uploads succeed
4. Verify no rate limit errors

**Expected Result:**
- All uploads complete successfully
- Server handles load gracefully
- No performance degradation
- Rate limits not exceeded

---

### 9.8 Security Tests

#### Test Case 18: Unauthorized Event Access
**Scenario:** Attempt to access another user's event

**Prerequisites:**
- User A creates event
- User B is authenticated

**Steps:**
1. User B attempts GET `/api/v1/events/{userA_eventId}`
2. Verify response status is 403
3. Verify no event data returned

**Expected Result:**
- Request rejected with 403 status
- No unauthorized data access
- Clear error message

---

#### Test Case 19: Token Expiration Handling
**Scenario:** Make request with expired token

**Prerequisites:**
- User has expired JWT token

**Steps:**
1. Make authenticated request with expired token
2. Verify response status is 401
3. Verify automatic token refresh attempted
4. Verify redirect to login if refresh fails

**Expected Result:**
- Expired token detected
- Automatic refresh attempted
- User redirected to login if needed
- Session state cleared

---

#### Test Case 20: SQL Injection Prevention
**Scenario:** Attempt SQL injection in slug parameter

**Prerequisites:**
- User is authenticated

**Steps:**
1. POST `/api/v1/events` with malicious slug
2. Verify slug is sanitized
3. Verify no database errors
4. Verify no unauthorized data access

**Expected Result:**
- Malicious input sanitized
- No SQL injection possible
- Database integrity maintained
- Request handled safely

---

## 10. Implementation Checklist

### Backend Development Tasks

- [ ] **Events API**
  - [ ] Implement POST `/api/v1/events` endpoint
  - [ ] Implement GET `/api/v1/events` endpoint
  - [ ] Implement GET `/api/v1/events/{eventId}` endpoint
  - [ ] Implement PUT `/api/v1/events/{eventId}` endpoint
  - [ ] Implement GET `/api/v1/events/slug/{slug}` endpoint
  - [ ] Implement POST `/api/v1/events/{eventId}/guests` endpoint
  - [ ] Add slug uniqueness validation
  - [ ] Add event ownership authorization
  - [ ] Implement event expiration logic

- [ ] **Media & Upload API**
  - [ ] Implement POST `/api/v1/uploads/presign` endpoint
  - [ ] Implement POST `/api/v1/media/confirm` endpoint
  - [ ] Configure R2 storage integration
  - [ ] Implement multipart upload support
  - [ ] Add file size validation
  - [ ] Add MIME type validation
  - [ ] Implement thumbnail generation
  - [ ] Add media processing pipeline

- [ ] **Albums API**
  - [ ] Implement GET `/api/v1/events/{eventId}/albums` endpoint
  - [ ] Implement GET `/api/v1/events/{eventId}/albums/{albumId}` endpoint
  - [ ] Add album creation logic
  - [ ] Implement media-album associations

- [ ] **Authentication & Authorization**
  - [ ] Integrate Supabase Auth
  - [ ] Implement JWT validation
  - [ ] Add guest session management
  - [ ] Implement role-based access control
  - [ ] Add token refresh logic

- [ ] **Payment Integration**
  - [x] Implement Razorpay order creation (API: POST /api/v1/payments/orders)
  - [x] Implement payment verification (API: POST /api/v1/payments/verify)
  - [x] Add webhook handler (API: POST /api/v1/payments/webhook)
  - [x] Implement payment record storage
  - [ ] Add plan upgrade logic

- [ ] **Error Handling**
  - [ ] Standardize error response format
  - [ ] Implement validation error handling
  - [ ] Add rate limiting
  - [ ] Implement retry logic
  - [ ] Add logging and monitoring

- [ ] **Performance Optimization**
  - [ ] Implement caching strategy
  - [ ] Add database indexing
  - [ ] Optimize query performance
  - [ ] Implement CDN integration
  - [ ] Add response compression

- [ ] **Testing**
  - [ ] Write unit tests for all endpoints
  - [ ] Write integration tests
  - [ ] Implement load testing
  - [ ] Add security testing
  - [ ] Create test data fixtures

---

## 11. API Versioning Strategy

### Current Version: v1

**Base Path:** `/api/v1`

**Versioning Approach:**
- URL path versioning (e.g., `/api/v1`, `/api/v2`)
- Maintain backward compatibility within major versions
- Deprecation notices 6 months before removal
- Support previous version for 12 months after new version release

**Breaking Changes:**
- Require new major version
- Examples: Removing fields, changing field types, changing authentication

**Non-Breaking Changes:**
- Can be added to current version
- Examples: Adding optional fields, new endpoints, new query parameters

---

## 12. Monitoring & Observability

### Key Metrics to Track

**API Performance:**
- Request latency (p50, p95, p99)
- Error rate by endpoint
- Request volume by endpoint
- Response size distribution

**Upload Performance:**
- Upload success rate
- Average upload time
- Chunk retry rate
- File size distribution

**Business Metrics:**
- Events created per day
- Media uploaded per event
- Guest registrations per event
- Payment conversion rate

**Error Tracking:**
- Error frequency by type
- Error resolution time
- User-impacting errors
- System errors

### Logging Requirements

**Request Logging:**
```json
{
  "timestamp": "2026-07-31T13:00:00.000Z",
  "method": "POST",
  "path": "/api/v1/events",
  "status": 201,
  "duration_ms": 245,
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "request_id": "req_abc123"
}
```

**Error Logging:**
```json
{
  "timestamp": "2026-07-31T13:00:00.000Z",
  "level": "error",
  "message": "Failed to create event",
  "error": "Database connection timeout",
  "stack_trace": "...",
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "request_id": "req_abc123"
}
```

---

## 13. Security Considerations

### Authentication Security
- JWT tokens expire after 1 hour
- Refresh tokens expire after 30 days
- Tokens stored securely (httpOnly cookies)
- CSRF protection enabled

### Data Security
- All API calls over HTTPS
- Sensitive data encrypted at rest
- PII data anonymized in logs
- Regular security audits

### Rate Limiting
- Per-user rate limits enforced
- IP-based rate limiting for public endpoints
- Exponential backoff for repeated failures
- DDoS protection enabled

### Input Validation
- All inputs sanitized
- SQL injection prevention
- XSS prevention
- File upload validation (type, size, content)

---

## 14. Support & Troubleshooting

### Common Issues

**Issue 1: 401 Unauthorized**
- **Cause:** Expired or invalid token
- **Solution:** Refresh token or re-authenticate
- **Prevention:** Implement automatic token refresh

**Issue 2: Upload Fails**
- **Cause:** File too large, network timeout, or invalid file type
- **Solution:** Check file size/type, retry upload, check network
- **Prevention:** Validate files before upload, implement chunking

**Issue 3: Payment Verification Fails**
- **Cause:** Invalid signature or network issue
- **Solution:** Retry verification, check Razorpay credentials
- **Prevention:** Implement webhook fallback

**Issue 4: Gallery Not Loading**
- **Cause:** Event not found or no media uploaded
- **Solution:** Verify event exists, check media status
- **Prevention:** Show appropriate empty states

### Debug Mode

Enable debug logging by setting:
```
NEXT_PUBLIC_API_DEBUG=true
```

This will log:
- All API requests and responses
- Authentication token details
- Upload progress details
- Error stack traces

---

## 15. Changelog

### Version 1.0 (2026-07-31)
- Initial API specification
- Events API endpoints
- Media upload endpoints
- Payment integration
- Guest authentication
- Album management

### Planned Features (v1.1)
- Face search API
- Advanced filtering
- Bulk operations
- Export functionality
- Analytics endpoints

---

## Appendix A: Plan Tiers & Limits

### Basic Plan
- **Price:** ₹599/event (API plan code `basic`)
- **Photos:** 10,000 (iPhone) / 5,000 (Pro)
- **Videos:** 0
- **Storage:** 50GB
- **Retention:** 30 days
- **Upload Window:** 7 days (plus any QR add-on days)
- **Features:** QR sharing, guest upload, basic gallery

### Premium Plan (shown as "Pro" in the UI)
- **Price:** ₹999/event (API plan code `premium`)
- **Photos:** 20,000 (iPhone) / 10,000 (Pro)
- **Videos:** 0
- **Storage:** 100GB
- **Retention:** 90 days
- **Upload Window:** 14 days (plus any QR add-on days)
- **Features:** All Basic + face search, high-res downloads

---

## Appendix B: Supported File Types

### Images
- JPEG (.jpg, .jpeg)
- PNG (.png)
- HEIC (.heic) - iOS format
- WebP (.webp)

### Videos
- MP4 (.mp4)
- MOV (.mov)
- AVI (.avi)
- WebM (.webm)

### Size Limits
- **Max File Size:** 500MB per file
- **Max Total Upload:** Based on plan storage limit
- **Recommended Image Size:** < 10MB for optimal performance
- **Recommended Video Size:** < 100MB for optimal performance

---

## Appendix C: HTTP Status Code Reference

| Code | Name | Description | When to Use |
|------|------|-------------|-------------|
| 200 | OK | Success | GET, PUT, PATCH success |
| 201 | Created | Resource created | POST success |
| 204 | No Content | Success, no body | DELETE success |
| 400 | Bad Request | Invalid input | Validation errors |
| 401 | Unauthorized | Auth required | Missing/invalid token |
| 403 | Forbidden | No permission | Authorization failure |
| 404 | Not Found | Resource missing | Invalid ID/slug |
| 409 | Conflict | Resource conflict | Duplicate slug |
| 413 | Payload Too Large | File too big | Size limit exceeded |
| 429 | Too Many Requests | Rate limited | Quota exceeded |
| 500 | Internal Server Error | Server error | Unexpected errors |
| 503 | Service Unavailable | Maintenance | Planned downtime |

---

## Appendix D: Environment Variables

### Required Variables (UI)

```bash
# API Configuration
NEXT_PUBLIC_API_BASE_URL=https://api.yaadein.com

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Feature Flags
NEXT_PUBLIC_USE_MOCK_API=false
NEXT_PUBLIC_ENABLE_FACE_SEARCH=true
NEXT_PUBLIC_API_DEBUG=false
```

### API-only variables

Razorpay is configured on the API, not in the UI. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` in the API's environment. The UI no longer reads `NEXT_PUBLIC_RAZORPAY_KEY_ID` or `RAZORPAY_KEY_SECRET`.

---

## Appendix E: Contact & Support

**Technical Support:**
- Email: dev@yaadein.com
- Documentation: https://docs.yaadein.com
- API Status: https://status.yaadein.com

**Emergency Contact:**
- On-call Engineer: +91-XXXX-XXXXXX
- Slack Channel: #yaadein-api-support

**Feedback:**
- Feature Requests: https://feedback.yaadein.com
- Bug Reports: https://github.com/yaadein/issues

---

**Document End**

*This specification is a living document and will be updated as the API evolves. Last updated: 2026-07-31*
