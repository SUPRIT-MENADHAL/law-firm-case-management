# API Documentation

Base URL: `http://localhost:5000/api` (or `/api` via the Vite proxy at
`http://localhost:5173`).

All responses follow the envelope:

```json
{ "success": true, "message": "OK", "data": { /* … */ } }
```

Errors:

```json
{ "success": false, "message": "Unauthorized access" }
```

## Authentication

| Method | URL                  | Auth | Role        | Description |
|--------|----------------------|------|-------------|-------------|
| POST   | /auth/register       | —    | public      | Create a client account |
| POST   | /auth/login          | —    | public      | Returns JWT + user |
| POST   | /auth/logout         | ✅   | any         | Logs out (no token rotation) |
| GET    | /auth/me             | ✅   | any         | Current user |
| PUT    | /auth/profile        | ✅   | any         | Update own profile |
| PUT    | /auth/change-password| ✅   | any         | Change password |

## Users (admin)

| Method | URL                | Role  |
|--------|--------------------|-------|
| GET    | /users             | admin |
| GET    | /users/:id         | admin |
| POST   | /users             | admin |
| PUT    | /users/:id         | admin |
| DELETE | /users/:id         | admin |
| PATCH  | /users/:id/status  | admin |

## Lawyers

| Method | URL            | Role  |
|--------|----------------|-------|
| GET    | /lawyers       | any   |
| GET    | /lawyers/:id   | any   |
| POST   | /lawyers       | admin |
| PUT    | /lawyers/:id   | admin |

## Clients

| Method | URL            | Role  |
|--------|----------------|-------|
| GET    | /clients       | any   |
| GET    | /clients/:id   | any   |
| POST   | /clients       | admin |
| PUT    | /clients/:id   | admin |

## Cases

| Method | URL                          | Role  |
|--------|------------------------------|-------|
| GET    | /cases                       | any   |
| GET    | /cases/mine                  | any   |
| GET    | /cases/:id                   | any   |
| POST   | /cases                       | admin / lawyer |
| PUT    | /cases/:id                   | admin (or assigned lawyer) |
| DELETE | /cases/:id                   | admin |
| PATCH  | /cases/:id/status            | admin / lawyer |
| PATCH  | /cases/:id/assign-lawyer     | admin / lawyer |
| PATCH  | /cases/:id/assign-staff      | admin / lawyer |

`GET /cases` supports: `page`, `limit`, `search`, `status`, `caseType`,
`priority`, `lawyer`, `client`.

## Documents

| Method | URL                              | Role  |
|--------|----------------------------------|-------|
| POST   | /documents/upload (multipart)    | admin / lawyer / staff |
| GET    | /documents/case/:caseId          | any (visibility enforced) |
| GET    | /documents/:id                   | any (visibility enforced) |
| PATCH  | /documents/:id/visibility        | admin / lawyer |
| DELETE | /documents/:id                   | uploader or admin |

## Hearings

| Method | URL                          | Role  |
|--------|------------------------------|-------|
| GET    | /hearings                    | any (scoped) |
| GET    | /hearings/case/:caseId       | any (scoped) |
| POST   | /hearings                    | admin / lawyer / staff |
| PUT    | /hearings/:id                | admin / lawyer / staff |
| DELETE | /hearings/:id                | admin / lawyer / staff |

`GET /hearings?upcoming=true` returns only hearings in the future.

## Tasks

| Method | URL                | Role  |
|--------|--------------------|-------|
| GET    | /tasks             | any (scoped) |
| GET    | /tasks/:id         | any   |
| POST   | /tasks             | admin / lawyer |
| PUT    | /tasks/:id         | any   |
| DELETE | /tasks/:id         | any   |
| PATCH  | /tasks/:id/status  | any   |

## Notes

| Method | URL                          | Role  |
|--------|------------------------------|-------|
| GET    | /notes/case/:caseId          | any (clients see only `client_visible`) |
| POST   | /notes                       | admin / lawyer |
| PUT    | /notes/:id                   | author / admin |
| DELETE | /notes/:id                   | author / admin |

## Notifications

| Method | URL                          | Role |
|--------|------------------------------|------|
| GET    | /notifications               | any  |
| PATCH  | /notifications/:id/read      | any  |
| PATCH  | /notifications/read-all      | any  |

## Activities (audit log)

| Method | URL                          | Role  |
|--------|------------------------------|-------|
| GET    | /activities                  | admin |
| GET    | /activities/case/:caseId     | any (case members) |

## AI

| Method | URL                          | Role  |
|--------|------------------------------|-------|
| GET    | /ai/status                   | admin / lawyer |
| POST   | /ai/summarize-document       | admin / lawyer |
| POST   | /ai/analyze-document         | admin / lawyer |
| POST   | /ai/ask-case                 | admin / lawyer |
| POST   | /ai/extract-information      | admin / lawyer |

### AI responses

If `AI_API_KEY` is missing, every AI endpoint returns:

```json
{ "success": false, "message": "AI features are currently unavailable. Please configure the AI service." }
```

## Dashboard

| Method | URL                  | Role  |
|--------|----------------------|-------|
| GET    | /dashboard/admin     | admin |
| GET    | /dashboard/lawyer    | lawyer |
| GET    | /dashboard/staff     | staff |
| GET    | /dashboard/client    | client |

## Error codes

| Code | Meaning                 |
|------|-------------------------|
| 400  | Validation error        |
| 401  | Not authenticated       |
| 403  | Forbidden               |
| 404  | Not found               |
| 409  | Conflict (duplicate)    |
| 422  | Invalid input           |
| 500  | Server error            |
| 503  | AI Unavailable          |

## Sample flow

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "lawyer@lawfirm.demo", "password": "Demo@12345" }
```

```json
{ "success": true, "message": "Logged in", "data": {
  "user": { "_id": "…", "name": "Rahul Mehta", "role": "lawyer", "email": "lawyer@lawfirm.demo" },
  "token": "eyJhbGciOi…" }
}
```

Use the token on subsequent requests:

```http
GET /api/cases
Authorization: Bearer <token>
```
