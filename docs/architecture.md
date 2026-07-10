# ThreatLens AI — Architecture

## Overview

ThreatLens AI is an end-to-end AI Security Engineering platform that combines:

- React frontend,
- FastAPI backend,
- PostgreSQL database,
- Docker Compose infrastructure,
- JWT authentication,
- RBAC authorization,
- AI/ML detection modules,
- security events and alerts,
- biometric MFA enrollment foundation.

The architecture is intentionally modular and layered so the project can grow over time without becoming a microservice-heavy system too early.

---

## High-level architecture

```text
Browser / React frontend
  ↓
FastAPI REST API
  ↓
Pydantic schemas and validation
  ↓
Service layer
  ↓
Repository layer
  ↓
PostgreSQL database
```

AI detection pipeline:

```text
User input / network event / transaction
  ↓
Feature engineering
  ↓
ML / DL model inference
  ↓
Rule-based security checks
  ↓
Detection result
  ↓
SecurityEvent
  ↓
Alert
  ↓
Explanation / SOC analyst workflow
```

Biometric MFA pipeline:

```text
Registration
  ↓
MFA method selected
  ↓
Biometric enrollment token
  ↓
Camera / voice sample capture
  ↓
Backend validation
  ↓
Biometric credential stored

Login
  ↓
Password verification
  ↓
Biometric challenge token
  ↓
Fresh camera / voice sample
  ↓
Backend verification foundation
  ↓
JWT access token
```

---

## Backend layers

### API layer

Location:

```text
backend/app/api/v1/
```

Responsibilities:

- FastAPI routes,
- request/response handling,
- dependency injection,
- HTTP status mapping,
- authentication-protected endpoints.

Examples:

- `auth.py`,
- `alerts.py`,
- `events.py`,
- fraud, intrusion and autoencoder endpoints.

### Schema layer

Location:

```text
backend/app/schemas/
```

Responsibilities:

- request validation,
- response contracts,
- Pydantic models,
- MFA/auth payload contracts.

### Service layer

Location:

```text
backend/app/services/
```

Responsibilities:

- business logic,
- authentication flow,
- biometric enrollment and verification foundation,
- detection orchestration,
- alert explanation logic.

### Repository layer

Location:

```text
backend/app/repositories/
```

Responsibilities:

- database access,
- query logic,
- persistence boundaries,
- keeping SQLAlchemy usage outside API handlers.

### Database models

Location:

```text
backend/app/db/models/
```

Main entities:

- users,
- security events,
- alerts,
- biometric credentials.

---

## Frontend architecture

Location:

```text
frontend/src/
```

Main areas:

```text
api/        API clients
app/        app routing, layout, auth helpers
pages/      dashboard, alerts, events, AI detection, auth, biometric pages
```

Frontend responsibilities:

- login/register UX,
- dashboard visualization,
- AI Detection Lab forms,
- alert management views,
- biometric enrollment and login screens,
- camera and microphone sample capture.

---

## Database and migrations

PostgreSQL stores:

- users,
- roles,
- MFA method,
- biometric credential metadata,
- security events,
- alerts,
- alert status and severity,
- generated demo data.

Migrations are managed with Alembic.

Important migrations include:

- initial user/auth tables,
- security events,
- alerts,
- alert enums,
- MFA method for users,
- biometric credentials.

---

## Biometric MFA design

The biometric module is currently an MVP/foundation, not full biometric identity recognition.

Current backend behavior:

- validates that face/audio samples are present,
- validates sample format,
- rejects empty samples,
- stores hashed MVP credentials,
- requires fresh samples during login.

Future architecture:

```text
Face sample
  ↓
Face detection
  ↓
Face embedding model
  ↓
Embedding vector stored in DB
  ↓
Login sample embedding
  ↓
Similarity score
  ↓
Pass / fail decision
```

Voice verification direction:

```text
Voice sample
  ↓
Voice activity detection
  ↓
Speaker embedding model
  ↓
Embedding vector stored in DB
  ↓
Login sample embedding
  ↓
Similarity score
  ↓
Pass / fail decision
```

---

## Product and engineering context

ThreatLens AI is designed as a product-oriented security platform rather than an isolated ML experiment.

The project connects:

- user authentication,
- security monitoring,
- ML/DL inference,
- event and alert generation,
- analyst explanations,
- frontend workflows,
- Docker-based deployment,
- testing and documentation.

This end-to-end structure is important for AI Security roles because real systems require more than a model. They require data flow, API contracts, validation, persistence, user experience, tests, deployment and future maintainability.

---

## Cloud-ready architecture direction

The current version runs locally with Docker Compose, but the architecture is intentionally prepared for future cloud deployment.

Planned cloud direction:

```text
Frontend
  → static hosting / containerized React app

Backend API
  → containerized FastAPI service

Database
  → managed PostgreSQL

ML artifacts
  → model storage / artifact registry

Background processing
  → queue-based async workers

Monitoring
  → structured logs, metrics, alerting

Security
  → secrets manager, HTTPS, RBAC, audit logs
```

Future cloud improvements:

- deploy backend and frontend as separate services,
- use managed PostgreSQL,
- move secrets to a cloud secrets manager,
- add CI/CD deployment pipeline,
- introduce cloud logging and monitoring,
- add model artifact versioning,
- prepare background workers for heavier ML tasks,
- add object storage for datasets and model artifacts.

This direction is aligned with building production-ready AI security systems rather than only local prototypes.

---

## Docker startup evidence

![Docker Clean Reset](images/docker-clean-reset.png)

Full local environment reset removing frontend, backend, PostgreSQL containers, database volume and Docker network.

![Docker Fresh Startup](images/docker-fresh-startup.png)

Fresh startup rebuilding backend and frontend images, creating PostgreSQL database volume, starting containers and streaming logs.
