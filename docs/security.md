# Security

## Authentication

- Passwords are hashed with **bcrypt** (cost 10).
- The API issues **JWT access tokens** (`HS256`) with a 7-day expiry.
- The frontend stores the token in `localStorage` and adds it as
  `Authorization: Bearer <token>` on every request.
- A 401 response from the API triggers client-side logout.

## Authorization

- **Role middleware** (`roleMiddleware.js`) restricts routes to allowed
  roles. Route definitions spell out the allowed roles explicitly.
- **Case access helper** (`utils/caseAccess.js`) is invoked by every
  case-scoped controller (documents, hearings, tasks, notes, AI). It
  enforces:
  - admins see everything
  - lawyers see their assigned cases
  - staff see cases where they appear in `assignedStaff`
  - clients see only their own cases
- Notes and documents have a separate **visibility** flag (`internal` /
  `client_visible`); clients can never retrieve internal records — even
  if they know the ID.
- The frontend uses `RoleProtectedRoute` only for UX; **server-side
  enforcement is always the source of truth**.

## Input validation

- **Zod schemas** validate every controller's input.
- Invalid input returns **422** with a human-readable message.
- Passwords are never returned in API responses — the `User` model hides
  them with `select: false` and `toSafeJSON()`.

## Rate limiting

- `express-rate-limit` is applied:
  - 1000 requests / 15min per IP globally.
  - 30 requests / 15min per IP on `/api/auth/*` (login, register).

## Security headers

- **Helmet** is enabled with `crossOriginResourcePolicy: cross-origin`
  to keep Cloudinary assets loadable.

## CORS

- Allowlist comes from `CLIENT_URL` (comma-separated). Default is
  `http://localhost:5173`.

## File uploads

- **Multer** limits files to 15 MB.
- Only `application/pdf`, DOCX, TXT, JPG, JPEG, PNG are accepted.
- Files are streamed to **Cloudinary** with a per-case folder. If
  Cloudinary isn't configured, the controller still accepts the upload
  but stores a placeholder URL — the developer can fix configuration
  without crashing the app.

## Environment variables

Sensitive values are read at startup from `process.env`:

```
MONGODB_URI
JWT_SECRET
CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET
AI_API_KEY / AI_MODEL / AI_BASE_URL
```

No secrets are committed; `.env.example` lists the keys only.

## AI safety

The AI service is isolated in `server/src/services/aiService.js`.
Important safeguards:

- The application never calls the AI endpoint without the user first
  passing both `authMiddleware` and `roleMiddleware(admin|lawyer)`.
- The AI is never sent a list of all documents. It receives only the
  documents for the **single case** the user is currently authorized to
  view.
- Outputs begin with a clear disclaimer that they are **not legal
  advice** and do not replace a lawyer.
- When `AI_API_KEY` is missing, every endpoint returns a graceful
  "unavailable" message; nothing else is affected.

## Things deliberately left out

- **Refresh tokens / token rotation** — beyond scope; can be added later.
- **Email notifications** — only Socket.IO is used for now.
- **OCR** — image-only PDFs without text get a clear message instead of
  fake summaries.
