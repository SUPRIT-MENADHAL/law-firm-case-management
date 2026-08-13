# Database Design

The application uses **MongoDB Atlas** via **Mongoose**. Below is a
description of every model and the relationships between them.

## Entity Relationship Overview

```
┌────────────┐ 1     1 ┌──────────────────┐
│ User       │─────────│  LawyerProfile   │
│            │         └──────────────────┘
│  _id       │ 1     1 ┌──────────────────┐
│  role      │─────────│  ClientProfile   │
│  email     │         └──────────────────┘
└────────────┘
      │ 1
      │ 0..*
      ▼
┌──────────────────────────────────────────┐
│ Case                                     │
│  - client (User)                         │
│  - assignedLawyer (User)                 │
│  - assignedStaff (User[])= 0..*          │
│  - createdBy (User)                      │
│  - caseNumber, status, priority, ...    │
└──────────────────────────────────────────┘
      │ 1
      │ 0..*
      ├──────────────┬──────────────┬──────────────┬──────────────┐
      ▼              ▼              ▼              ▼              ▼
┌─────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│Document │  │ Hearing  │  │Task      │  │ Note     │  │ Activity │
└─────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘
                                                       │
                                                       ▼
                                                ┌──────────────┐
                                                │ Notification │
                                                └──────────────┘
```

## Models

### User

| Field        | Type    | Notes                              |
|--------------|---------|------------------------------------|
| name         | String  | required, 2–80                     |
| email        | String  | unique, lowercased                 |
| password     | String  | bcrypt, hidden in API responses    |
| role         | enum    | admin / lawyer / staff / client    |
| phone        | String  | optional                           |
| profileImage | String  | optional                           |
| isActive     | Boolean | default true                       |

### ClientProfile

One-to-one with `User` (role === 'client'). Holds non-sensitive personal
information: address, date of birth, emergency contact, occupation.

### LawyerProfile

One-to-one with `User` (role === 'lawyer'). Holds bar registration number,
specializations, experience, office location, bio, availability status.

### Case

| Field              | Type     | Notes                                   |
|--------------------|----------|-----------------------------------------|
| caseNumber         | String   | unique, e.g. `CASE-2026-0001`           |
| title              | String   | required                                |
| description        | String   | optional                                |
| caseType           | enum     | civil/criminal/family/property/...      |
| status             | enum     | open/in_progress/hearing_scheduled/... |
| priority           | enum     | low/medium/high/urgent                  |
| client             | ObjectId | User (client)                           |
| assignedLawyer     | ObjectId | User (lawyer)                           |
| assignedStaff      | ObjectId[] | User (staff)                          |
| courtName/Location| String   | optional                                |
| judgeName          | String   | optional                                |
| filingDate         | Date     | default `Date.now`                      |
| nextHearingDate    | Date     | indexed                                 |
| opposingParty/Lawyer | String | optional                                |
| tags               | String[] | optional                                |
| createdBy          | ObjectId | User (admin/lawyer)                     |

### Document

| Field        | Type     | Notes                              |
|--------------|----------|------------------------------------|
| case         | ObjectId | ref Case                           |
| uploadedBy   | ObjectId | ref User                           |
| originalName | String   |                                    |
| fileUrl      | String   | Cloudinary URL                     |
| publicId     | String   | Cloudinary public id               |
| fileType     | String   | PDF / DOCX / TXT / PNG / JPG       |
| fileSize     | Number   | bytes                              |
| extractedText| String   | from pdf-parse or text             |
| aiSummary    | String   | JSON representation                |
| aiAnalysis   | Mixed    | JSON entities                      |
| visibility   | enum     | internal / client_visible          |

### Hearing

| Field          | Type     | Notes                          |
|----------------|----------|--------------------------------|
| case           | ObjectId |                                |
| date           | Date     | indexed                        |
| time           | String   |                                |
| court          | String   |                                |
| judge          | String   |                                |
| purpose        | String   |                                |
| result         | String   |                                |
| nextHearingDate| Date     |                                |
| createdBy      | ObjectId |                                |

### Task

| Field       | Type     | Notes                                  |
|-------------|----------|----------------------------------------|
| title       | String   |                                        |
| description | String   |                                        |
| case        | ObjectId | indexed                                |
| assignedTo  | ObjectId |                                        |
| assignedBy  | ObjectId |                                        |
| priority    | enum     | low/medium/high/urgent                 |
| dueDate     | Date     | indexed                                |
| status      | enum     | todo/in_progress/completed/overdue    |

### Note

| Field      | Type     | Notes                              |
|------------|----------|------------------------------------|
| case       | ObjectId |                                    |
| author     | ObjectId |                                    |
| content    | String   |                                    |
| visibility | enum     | internal / client_visible          |

### Notification

| Field       | Type     | Notes                              |
|-------------|----------|------------------------------------|
| recipient   | ObjectId |                                    |
| title       | String   |                                    |
| message     | String   |                                    |
| type        | enum     | hearing/task/document/case/system  |
| relatedCase | ObjectId | optional                           |
| isRead      | Boolean  | default false                      |

### Activity

| Field      | Type     | Notes                              |
|------------|----------|------------------------------------|
| user       | ObjectId |                                    |
| action     | String   | LOGIN, CREATE_CASE, etc.           |
| case       | ObjectId | optional                           |
| description| String   | human-readable                     |
| metadata   | Mixed    |                                    |
| ipAddress  | String   |                                    |
| timestamp  | Date     | (createdAt)                        |

## Authorization Patterns

Every case-scoped resource is protected by the `caseAccess.loadCaseForUser`
helper. It loads the case and verifies that the requesting user is:

- **admin** — always allowed
- **lawyer** — only if `assignedLawyer`
- **staff** — only if in `assignedStaff`
- **client** — only if they are the client

This is enforced **server-side** for every endpoint that returns case
documents, hearings, tasks, notes, AI responses, etc. The frontend never
decides what the user can see.
