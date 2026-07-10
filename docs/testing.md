# Testing

ThreatLens AI uses automated backend tests to verify API availability, authentication protection, RBAC behavior, alerts, AI detection endpoints and explanation providers.

---

## Test stack

- `pytest`
- FastAPI `TestClient`
- PostgreSQL test database
- SQLAlchemy
- pytest fixtures
- Docker-based test execution
- GitHub Actions workflow

---

## Running tests

From the project root:

```bash
docker compose exec backend pytest -v
```

Current result:

```text
39 passed, 4 warnings
```

Screenshot:

![Backend Tests Passed](images/backend-tests-39-passed.png)

---

## What is tested

### Health checks

- `GET /health`
- `GET /`

### Authentication protection

Protected endpoints are checked without authentication to confirm they reject unauthenticated requests.

Examples:

- `GET /users/me`
- `GET /users/`
- `GET /alerts/`
- `POST /intrusion/check`
- `POST /autoencoder/check`

### Authentication and RBAC

Tested scenarios:

| Scenario | Expected result |
|---|---|
| Register new user | `201 Created` |
| Duplicate registration | `400 Bad Request` |
| Login with valid credentials | `200 OK` + JWT |
| Login with wrong password | `401 Unauthorized` |
| Current user endpoint | `200 OK` |
| Regular user access to admin users list | `403 Forbidden` |
| Admin access to users list | `200 OK` |

### Alerts lifecycle

Tested scenarios:

- admin can list alerts
- regular user can list alerts
- admin can close alert
- regular user cannot close alert
- invalid alert status returns validation error
- non-existing alert returns 404

### Alert explanations

Tested scenarios:

- admin can explain alert
- regular user can explain alert
- transaction-related alert contains relevant causes
- non-existing alert returns 404

### Detection endpoints

Tested scenarios:

- regular user can access intrusion check
- regular user can access autoencoder check
- invalid payloads return validation errors
- admin receives expected detection responses

### Provider architecture

Unit tests cover:

- rule-based provider
- OpenAI provider foundation
- provider factory behavior
- unknown provider rejection

---

## Test screenshots from development

Older focused test runs are also documented:

![Auth RBAC Tests](images/pytest_auth_rbac_14_passed.png)

![Detection Endpoint Tests](images/pytest_detection_endpoints_26_passed.png)

![Provider Unit Tests](images/pytest_provider_unit_tests_34_passed.png)

![Alert Explanation Tests](images/pytest_alert_explanations_30_passed.png)

---

## Testing philosophy

The project uses tests to verify not only isolated functions, but real security behavior:

- protected endpoints require authentication
- role permissions are respected
- detection endpoints validate payloads
- alerts have lifecycle rules
- explanation providers follow response contracts

Future testing improvements:

- biometric enrollment tests
- biometric verification tests
- frontend component tests
- coverage reporting
- model artifact validation tests
- more CI matrix checks

![Alerts Lifecycle Tests](images/pytest_alerts_lifecycle_20_passed.png)

![Core API Tests](images/pytest_core_api_tests.png)

These additional focused test screenshots document earlier development milestones and show how the project was validated incrementally before the full Docker-based test suite reached `39 passed`.
