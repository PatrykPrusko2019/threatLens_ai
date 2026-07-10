# 🚀 ThreatLens AI

[![Tests](https://github.com/PatrykPrusko2019/threat_lens_ai/actions/workflows/tests.yml/badge.svg)](https://github.com/PatrykPrusko2019/threat_lens_ai/actions/workflows/tests.yml)

## AI-powered cybersecurity platform for SOC/SIEM workflows, detection engineering and authentication security

**ThreatLens AI** is a long-term AI Security Engineering portfolio project focused on cybersecurity monitoring, AI-assisted detection, alert management, authentication security and biometric MFA foundations.

The application combines a **FastAPI backend**, **React frontend**, **PostgreSQL database**, **Docker-based local infrastructure**, **JWT authentication**, **RBAC**, SOC-style alert monitoring, AI/ML detection modules, alert explanations and a biometric MFA enrollment/login foundation.

The project is designed to grow over multiple years toward a stronger **AI Security Specialist / Security AI Engineer** profile.

---

## Why this project exists

ThreatLens AI is built as a practical end-to-end project for learning and demonstrating:

- backend engineering with FastAPI and clean layered architecture,
- cybersecurity event and alert workflows,
- AI/ML inference inside a security application,
- fraud, intrusion and anomaly detection modules,
- authentication, RBAC and biometric MFA foundations,
- Docker-based reproducible local setup,
- automated backend tests and CI readiness,
- portfolio-quality documentation and screenshots.

The goal is not to build a small demo script, but a long-term platform that can gradually evolve into a professional AI security system.

---

## Product and business context

ThreatLens AI is designed as a practical AI Security Engineering project, not only as a set of isolated machine learning models.

The platform simulates a simplified SOC/SIEM workflow where security events, AI detections, risk scoring, alert management and analyst explanations are connected into one end-to-end application.

The business goal of the system is to support security analysts by:

- reducing manual triage effort,
- highlighting suspicious events faster,
- assigning severity and risk scores,
- connecting AI detection results with actionable alerts,
- providing explainable summaries for investigation,
- preparing the system for future LLM-assisted SOC workflows.

This project is developed as a long-term portfolio platform focused on the intersection of AI, cybersecurity, backend engineering, cloud-ready architecture and production-oriented software design.

---

## Current status

| Area | Status |
|---|---|
| Backend API | Working |
| React frontend | Working |
| PostgreSQL database | Working |
| Docker Compose setup | Working |
| JWT authentication | Working |
| RBAC | Working |
| Alerts and security events | Working |
| Fraud detection | Working |
| Intrusion detection | Working |
| Autoencoder anomaly detection | Working |
| Alert explanations | Working |
| Biometric MFA foundation | Working MVP |
| Backend tests | `39 passed` |

---

## Core features

### Authentication and authorization

- JWT-based authentication
- Password login
- Role-based access control
- Admin and regular user behavior
- Protected API endpoints
- Demo admin user for local portfolio testing

### Biometric MFA foundation

Supported authentication modes:

- Password only
- Password + camera
- Password + camera + voice

Current biometric flow:

1. User selects MFA method during registration.
2. Camera/voice users are redirected to biometric enrollment.
3. Frontend captures a real camera sample as `face_sample`.
4. For voice MFA, frontend records a real microphone sample as `voice_sample`.
5. Backend validates that the samples are present, formatted correctly and not empty.
6. Backend stores hashed MVP biometric credentials.
7. During login, the system requires a fresh camera and/or voice sample before issuing the final JWT.

Current limitation:

> This is not production-grade face recognition or speaker verification yet.  
> The current implementation is a biometric MFA foundation prepared for future face embedding and speaker verification models.

Planned next steps:

- face detection,
- face embedding comparison,
- speaker verification,
- similarity thresholds,
- liveness detection,
- anti-spoofing checks,
- risk-based authentication.

### SOC/SIEM dashboard

- alert metrics
- open/critical alert overview
- latest alerts
- logged-in user panel
- active AI security modules
- admin-protected actions

### Security events

- raw security event listing
- filtering by event type, severity, source IP and result limit
- event creation from detection modules
- severity mapping

### Alerts and explanations

- security alerts with severity, status and risk score
- alert lifecycle: open, in progress, closed
- AI/rule-based explanation panel
- possible causes
- severity explanation
- recommended response actions

### AI Detection Lab

ThreatLens AI contains a frontend lab for testing AI-assisted security modules:

- fraud detection,
- network intrusion detection,
- autoencoder anomaly detection.

Detection modules can create security events and alerts from suspicious inputs.

---

## End-to-end application flow

ThreatLens AI is built as a complete end-to-end application.

```text
User registration / login
        ↓
JWT authentication + RBAC
        ↓
SOC/SIEM dashboard
        ↓
AI Detection Lab
        ↓
Fraud / Intrusion / Autoencoder Detection
        ↓
SecurityEvent creation
        ↓
Alert generation
        ↓
Alert explanation
        ↓
Analyst review
```

The project demonstrates the full lifecycle of an AI-powered security feature:

1. user authentication,
2. protected access to the application,
3. structured input collection,
4. backend validation,
5. ML/DL inference,
6. event and alert generation,
7. explanation for the analyst,
8. dashboard visualization,
9. test coverage,
10. Docker-based local deployment.

This makes the project closer to a real engineering product than a standalone notebook or isolated ML experiment.

---

## Screenshots

The most important screenshots are embedded below. The complete screenshot gallery is available in:

```text
docs/screenshots.md
```

### SOC/SIEM dashboard

![SOC/SIEM Dashboard](docs/images/dashboard-overview.png)

Main security monitoring dashboard with alert metrics, recent alerts, logged-in user context and active AI security modules.

### Login

![Login Page](docs/images/login-page.png)

JWT-based authentication entry point with local demo account helper.

### MFA registration

![Register MFA Camera](docs/images/register-mfa-camera.png)

Registration flow with password and camera-based MFA selected.

![Register MFA Camera Voice](docs/images/register-mfa-camera-voice.png)

Stronger MFA mode requiring both camera and voice samples.

### Biometric enrollment

![Biometric Enrollment Camera](docs/images/biometric-enrollment-camera.png)

Biometric enrollment flow capturing a real camera sample before issuing the final access token.

### Biometric login verification

![Biometric Login Camera Voice](docs/images/biometric-login-camera-voice.png)

Login challenge requiring fresh camera and voice samples before creating the dashboard session.

### Alerts and AI explanation

![Alerts Explanation](docs/images/alerts-explanation.png)

Alert management view with AI-assisted security explanation, severity context, possible causes and recommended actions.

### Security events

![Security Events](docs/images/security-events.png)

Security events view with filters for event type, severity, source IP and result limit.

![Security Events Critical Filter](docs/images/security-events-critical-filter.png)

Focused critical-event view useful for analyst triage and incident review.

### AI Detection Lab

![Fraud Detection Normal](docs/images/ai-detection-fraud-normal.png)

Fraud detection module returning a low-risk result for a normal transaction profile.

![Fraud Detection](docs/images/ai-detection-fraud-detected.png)

Fraud detection module using simplified transaction input mapped to the backend ML model.

![Intrusion Detection Normal](docs/images/ai-detection-intrusion-normal.png)

Intrusion detection module returning a normal traffic decision.

![Intrusion Detection](docs/images/ai-detection-intrusion-detected.png)

Intrusion detection module creating security events and alerts from suspicious network traffic.

![Autoencoder Normal Traffic](docs/images/ai-detection-autoencoder-normal.png)

Autoencoder module returning a normal traffic decision.

![Autoencoder High-Risk Anomaly](docs/images/ai-detection-autoencoder-anomaly-high.png)

Autoencoder result with anomaly score, reconstruction error, severity and generated alert identifiers.

![Autoencoder Critical Anomaly](docs/images/ai-detection-autoencoder-anomaly-critical.png)

Autoencoder-based anomaly detection for abnormal network behavior.

### Backend API and tests

![Swagger Auth Endpoints](docs/images/swagger-auth-biometric-endpoints.png)

FastAPI Swagger documentation for registration, login, biometric enrollment and biometric verification endpoints.

![Backend Biometric Flow Logs](docs/images/backend-biometric-flow-logs.png)

Docker logs showing biometric enrollment, biometric verification and authenticated dashboard requests.

![Backend Tests Passed](docs/images/backend-tests-39-passed.png)

Docker-based backend test suite covering authentication, RBAC, alerts, detection endpoints and provider logic.

---

## System architecture

```text
React frontend
  ↓
FastAPI REST API
  ↓
Schemas / validation
  ↓
Service layer
  ↓
Repository layer
  ↓
PostgreSQL database

AI / security pipeline:
Input event or transaction
  ↓
Feature engineering
  ↓
ML / DL model inference
  ↓
Rule-based security checks
  ↓
SecurityEvent
  ↓
Alert
  ↓
Explanation / analyst workflow
```

More details:

```text
docs/architecture.md
```

---

## Tech stack

### Backend

- Python 3.11
- FastAPI
- SQLAlchemy
- PostgreSQL
- Alembic
- Pydantic
- JWT authentication
- pytest

### Frontend

- React
- TypeScript
- Vite
- React Router
- Axios
- TanStack Query
- Tailwind CSS
- Lucide icons

### AI / ML

- scikit-learn
- TensorFlow / Keras
- RandomForest
- IsolationForest
- Autoencoder neural network
- feature engineering pipelines

### Infrastructure

- Docker
- Docker Compose
- PostgreSQL container
- GitHub pull request workflow
- GitHub Actions test workflow

---

## Running locally with Docker

### 1. Clone repository

```bash
git clone https://github.com/PatrykPrusko2019/threat_lens_ai.git
cd threat_lens_ai
```

### 2. Start the full application

```bash
docker compose up -d --build
```

This starts:

- PostgreSQL database,
- FastAPI backend,
- React frontend.

Frontend:

```text
http://localhost:5173
```

Backend Swagger UI:

```text
http://localhost:8000/docs
```

### 3. Follow backend logs

```bash
docker compose logs -f backend
```

### 4. Clean reset from scratch

```bash
docker compose down -v --remove-orphans
docker compose up -d --build
```

This removes containers, database volume and Docker network, then rebuilds the application from a clean state.

![Docker Clean Reset](docs/images/docker-clean-reset.png)

![Docker Fresh Startup](docs/images/docker-fresh-startup.png)

### Demo admin account

```text
email: admin@example.com
password: admin123
```

The admin account is created automatically during backend startup.

---

## Tests

Run backend tests inside the backend container:

```bash
docker compose exec backend pytest -v
```

Current local result:

```text
39 passed
```

The test suite covers:

- health checks,
- root endpoint,
- authentication protection,
- JWT login flow,
- RBAC behavior,
- alerts lifecycle,
- alert explanations,
- detection endpoints,
- provider factory logic,
- OpenAI provider foundation without real API calls.

More details:

```text
docs/testing.md
```

---

## Datasets

ThreatLens AI uses two main public datasets for AI/ML experiments.

Raw datasets are not included in this repository because of file size and licensing constraints.

### 1. Credit Card Fraud Detection

Source:

```text
https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud
```

Expected local path:

```text
backend/ml/data/creditcard.csv
```

Example Kaggle CLI download:

```bash
mkdir -p backend/ml/data
kaggle datasets download -d mlg-ulb/creditcardfraud -p backend/ml/data --unzip
```

### 2. CICIDS Collection

Source:

```text
https://www.kaggle.com/datasets/dhoogla/cicidscollection
```

Expected local path used by training scripts:

```text
backend/ml/data/cicids/cic-collection.parquet
```

Example Kaggle CLI download:

```bash
mkdir -p backend/ml/data/cicids
kaggle datasets download -d dhoogla/cicidscollection -p backend/ml/data/cicids --unzip
```

If the downloaded CICIDS file has a different name or format, convert/rename the prepared parquet file to:

```text
backend/ml/data/cicids/cic-collection.parquet
```

More details:

```text
docs/datasets.md
```

---

## Retraining ML models

The application can run in demo mode with prepared model artifacts. Raw datasets are only needed when retraining models.

From the backend directory:

```bash
cd backend
```

### Fraud model

```bash
python ml/training/train_fraud.py
```

Optional evaluation:

```bash
python ml/training/evaluate_fraud_model.py
```

### CICIDS intrusion model

```bash
python ml/training/network/train_cicids_supervised_model.py
```

### CICIDS autoencoder model

```bash
python ml/training/network/train_cicids_autoencoder.py
```

### Prepare model artifacts for Docker/CI

```bash
python scripts/prepare_models.py
```

Expected model artifacts are stored under:

```text
backend/ml/models/
backend/ml/models/network/
```

---

## Documentation

Additional documentation:

```text
docs/architecture.md
docs/product_context.md
docs/ml_pipeline.md
docs/api_examples.md
docs/datasets.md
docs/testing.md
docs/screenshots.md
docs/roadmap.md
docs/portfolio_summary.md
```

---

## Future development

ThreatLens AI is planned as a multi-year AI Security Engineering project.

Short-term priorities:

- add backend tests for biometric enrollment and login flows,
- improve biometric validation and error messages,
- add audit logs for login and MFA events,
- improve screenshots and documentation,
- add better ML evaluation reports.

Long-term direction:

- face detection and face embedding comparison,
- speaker verification,
- liveness detection and anti-spoofing,
- risk-based authentication,
- alert correlation,
- MITRE ATT&CK mapping,
- threat intelligence enrichment,
- LLM/RAG security assistant,
- MLOps model lifecycle,
- cloud-ready deployment.

Full roadmap:

```text
docs/roadmap.md
```

---

## Portfolio positioning

ThreatLens AI is intentionally developed as a portfolio project that connects multiple areas required in modern AI security roles:

- software engineering,
- cybersecurity workflows,
- AI/ML model integration,
- authentication security,
- backend architecture,
- frontend product experience,
- Docker-based deployment,
- documentation and testing,
- long-term roadmap planning.

The project is not treated as a one-time demo. It is designed to be extended over multiple years toward a stronger AI Security Specialist / Security AI Engineer portfolio.

---

## CV-ready summary

Designed and developed **ThreatLens AI**, a full-stack AI-powered cybersecurity platform using FastAPI, React, PostgreSQL and Docker. Implemented JWT authentication, RBAC, SOC-style dashboard, alert management, fraud detection, intrusion detection, autoencoder-based anomaly detection and biometric MFA enrollment foundation with real camera and microphone sample capture. The project includes backend tests, Docker-based setup, ML model artifacts, dataset documentation and a long-term roadmap toward AI Security Engineering, MLOps, cloud deployment and LLM-assisted SOC workflows.

---

## Status

🚧 Active long-term development project.

The platform is continuously expanded with new AI detection modules, cybersecurity features, authentication security improvements and production-readiness work.
