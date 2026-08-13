# Architecture

## Overview

The Law Firm Case Management System is a single-page **React** application
that talks to a **Node + Express** REST API backed by **MongoDB Atlas**.
Authentication is JWT-based. Real-time updates use **Socket.IO** over the
same HTTP server. AI features are isolated behind a server-side service
that talks to an OpenAI-compatible API.

```
┌──────────────────────────────────────────────────────────────────────┐
│  React (Vite) SPA                                                   │
│  - AuthContext, NotificationContext, ProtectedRoute, RoleProtected  │
│  - Reusable components: Table, Badge, Modal, EmptyState, etc.        │
│  - Axios instance with token interceptor + 401 redirect               │
└──────────────────────────────────────────────────────────────────────┘
            │ REST (JSON)   │ WebSocket (Socket.IO)
            ▼               ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Express HTTP API  (server.js)                                       │
│  - Helmet, CORS, rate-limit                                          │
│  - authMiddleware (JWT)  → roleMiddleware                            │
│  - Controllers (thin) → Services (business logic) → Mongoose models  │
│  - Socket.IO server with JWT-auth handshake                          │
└──────────────────────────────────────────────────────────────────────┘
            │                                       │
            ▼                                       ▼
┌──────────────────────────┐         ┌──────────────────────────────┐
│  MongoDB Atlas           │         │  AI Service                  │
│  Users, Clients, Lawyers │         │  OpenAI-compatible chat API  │
│  Cases, Documents, etc.  │         │  Falls back gracefully when  │
│                          │         │  API key is missing.         │
└──────────────────────────┘         └──────────────────────────────┘
```

## Request lifecycle

```
User
  → React event
  → Axios (vía AuthContext token)
  → Express route
  → authMiddleware   (validate JWT, load user)
  → roleMiddleware   (allow role)
  → caseAccess helper (verify case membership when needed)
  → Controller (validate input, dispatch)
  → Service (business logic)
  → Mongoose model
  → MongoDB
  → response envelope: { success, message, data }
  → React UI updates
```

## Folder structure

```
server/
  src/
    config/      db, env, cloudinary, multer
    controllers/ thin route handlers
    middleware/  auth, role, error
    models/      Mongoose models
    routes/      Express routers
    services/    business logic, AI, uploads, notifications, activity
    sockets/     Socket.IO bootstrap
    validators/  Zod schemas
    utils/       AppError, response helpers, caseAccess, seed
  server.js entry-point
```

```
client/
  src/
    components/  Reusable UI (Sidebar, Modal, ConfirmDialog, etc.)
    context/     AuthContext, NotificationContext
    hooks/       ProtectedRoute, RoleProtectedRoute
    layouts/     AppLayout
    pages/       top-level routes
    services/    axios + endpoint helpers
    utils/       UI helpers, formatters
  main.jsx / App.jsx
```

## AI flow

```
React → POST /api/ai/ask-case
      → authMiddleware + roleMiddleware(admin|lawyer)
      → aiController.askCase
      → loadCaseForUser (only authorized case)
      → aiService.askCase(case, question, documents)
      → OpenAI /chat/completions (or graceful fallback)
      → JSON response back to React
```

The AI service **never** has access to an unrestricted document list. Every
endpoint accepts only an `id`, and the controller verifies the user can
view that case's documents before sending them to the model.

## Why these choices

- **JWT** is sufficient for this single-tenant demo. A refresh-token
  rotation can be added without changing the API surface.
- **Mongoose** keeps schemas and references ergonomic.
- **Zod** validates inputs at the controller boundary.
- **Helmet + rate-limit** are the baseline for production.
- **Socket.IO** lives in the same HTTP server for simplicity.
- **AI service** is isolated so we can swap providers without touching
  controllers.
