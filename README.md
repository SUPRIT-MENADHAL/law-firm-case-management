# Law Firm Case Management System

A production-quality **MERN + AI** platform for law firms to manage lawyers, clients, cases, documents, hearings, tasks, notes, notifications and audit logs — with role-based access control and an isolated AI service for document summarization, analysis and case Q&A.

> Built for CS portfolio and technical interview demonstration. All sample data is fictional.

## Features

- **Role-based access control** for Admin, Lawyer, Staff and Client
- **JWT** authentication with bcrypt password hashing
- **Case management** with status, priority, types, lawyer/staff assignment
- **Document upload** to Cloudinary with text extraction and visibility flags
- **Hearings, tasks, case notes** with permission-aware visibility
- **AI assistance** for document summary, document analysis and case Q&A
- **Audit log** of every important action
- **Real-time notifications** with Socket.IO
- **Dashboards** tailored per role
- **Search, filtering, pagination** at the backend
- **Professional UI** with Tailwind, Recharts, Lucide, React Hook Form + Zod

## Tech Stack

| Layer    | Tech                                                                 |
|----------|----------------------------------------------------------------------|
| Frontend | React + Vite, React Router, Axios, Tailwind, Recharts, Lucide, RHF+Zod, React Hot Toast |
| Backend  | Node + Express, Mongoose, JWT, bcryptjs, Multer, Cloudinary, Socket.IO, Helmet, express-rate-limit, Zod |
| AI       | OpenAI-compatible HTTP API (env-driven, optional, graceful fallback) |
| DB       | MongoDB Atlas via Mongoose                                          |

## Architecture

```
React (Vite)  ──Axios──▶  Express REST API  ──▶  Mongoose  ──▶  MongoDB Atlas
        ▲                       │
        │                       ▼
        │                  AI Service (OpenAI-compatible)  ──▶  external / fallback
        │
        └──Socket.IO──▶  Notifications (real-time)
```

See `docs/architecture.md` for the full design.

## User Roles

- **Admin** — full system access, user/lawyer/staff management, audit logs
- **Lawyer** — own cases, documents, hearings, tasks, AI assist
- **Staff** — supporting role on assigned cases (no AI, no admin)
- **Client** — only own cases, hearings, client-visible documents/notes

## AI Features

1. `POST /api/ai/summarize-document` — structured case-style summary
2. `POST /api/ai/analyze-document` — JSON entities (parties, dates, claims, …)
3. `POST /api/ai/ask-case` — case-grounded Q&A over authorized documents

The AI service lives in `server/src/services/aiService.js` and is **always safe to disable**: without an API key it returns a clear "AI features are currently unavailable" message — no crashes.

## Database Design

See `docs/database-design.md` for schemas and relationships.

## API Documentation

See `docs/api-documentation.md`. A Postman collection is included at `docs/postman_collection.json`.

## Installation

```bash
# from the repo root
npm install
npm install --workspace server
npm install --workspace client
```

Copy environment templates and fill in values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

## Environment Variables

### `server/.env`

| Var                      | Required | Notes                              |
|--------------------------|----------|------------------------------------|
| `PORT`                   | No       | Defaults to 5000                   |
| `MONGODB_URI`            | Yes      | Atlas connection string            |
| `JWT_SECRET`             | Yes      | Long random string                 |
| `CLIENT_URL`             | Yes      | CORS origin, default `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME`  | Yes for uploads |                              |
| `CLOUDINARY_API_KEY`     | Yes for uploads |                              |
| `CLOUDINARY_API_SECRET`  | Yes for uploads |                              |
| `AI_API_KEY`             | No       | Disables AI gracefully if missing  |
| `AI_MODEL`               | No       | Defaults to `gpt-4o-mini`          |
| `AI_BASE_URL`            | No       | Defaults to OpenAI's endpoint      |
| `NODE_ENV`               | No       | `development` / `production`       |

### `client/.env`

| Var                | Notes                       |
|--------------------|-----------------------------|
| `VITE_API_URL`     | Defaults to `/api` (proxied)|
| `VITE_SOCKET_URL`  | Defaults to same host       |

## Running

```bash
# Both servers (frontend + backend)
npm run dev

# Or individually
npm run dev:server
npm run dev:client
```

## Seeding

```bash
npm run seed
```

## Demo Credentials

| Role   | Email                     | Password      |
|--------|---------------------------|---------------|
| Admin  | admin@lawfirm.demo        | Demo@12345    |
| Lawyer | lawyer@lawfirm.demo       | Demo@12345    |
| Staff  | staff@lawfirm.demo        | Demo@12345    |
| Client | client@lawfirm.demo       | Demo@12345    |

Additional seeded accounts share the same password (e.g. `lawyer2@lawfirm.demo`).

## Security

- bcrypt password hashing
- JWT access tokens (no refresh tokens to keep the surface area simple)
- Helmet + CORS allowlist
- `express-rate-limit` on auth endpoints
- Server-side authorization for every case-scoped resource
- File type and size validation
- No secrets in source

## Testing

```bash
npm test
```

Backend tests cover registration, login, JWT, roles, case creation and access control.

## Future Improvements

- Refresh tokens & token rotation
- Email notifications (currently socket-only)
- OCR for image-only PDFs
- Time tracking / billing module
- Calendar view for hearings (e.g. FullCalendar)
- Internationalization

## Author

Built as a senior full-stack portfolio project.
