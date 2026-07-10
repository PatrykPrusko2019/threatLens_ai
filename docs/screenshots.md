# Screenshots and Demo Evidence

This document contains the complete screenshot set used to present ThreatLens AI as a long-term AI Security Engineering portfolio project.

The screenshots cover the end-to-end application: Docker startup, authentication, biometric MFA enrollment, AI Detection Lab, SOC/SIEM dashboard, alerts, API documentation and automated tests.

## Application overview

### SOC/SIEM Dashboard

![SOC/SIEM Dashboard](images/dashboard-overview.png)

Main dashboard with alert metrics, recent alerts, user context and active AI security modules.

### Login Page

![Login Page](images/login-page.png)

JWT login page with local demo account helper for quick Docker portfolio testing.

## Biometric MFA flow

### MFA Registration — Camera

![MFA Registration — Camera](images/register-mfa-camera.png)

Registration screen showing password plus camera MFA selected.

### MFA Registration — Camera + Voice

![MFA Registration — Camera + Voice](images/register-mfa-camera-voice.png)

Registration screen showing stronger MFA requiring both camera and microphone samples.

### Biometric Enrollment — Camera

![Biometric Enrollment — Camera](images/biometric-enrollment-camera.png)

Enrollment screen capturing a real camera sample before the final access token is issued.

### Biometric Login Verification — Camera + Voice

![Biometric Login Verification — Camera + Voice](images/biometric-login-camera-voice.png)

Login challenge requiring fresh camera and voice samples before creating the authenticated session.

### Backend Biometric Flow Logs

![Backend Biometric Flow Logs](images/backend-biometric-flow-logs.png)

Docker logs showing biometric enrollment, biometric verification and authenticated dashboard requests.

## SOC/SIEM workflow

### Alerts and AI Explanation

![Alerts and AI Explanation](images/alerts-explanation.png)

Alert management screen with explanation, severity context, possible causes and recommended response actions.

### Security Events

![Security Events](images/security-events.png)

Security event table with filters for event type, severity, source IP and result limit.

### Security Events — Critical Filter

![Security Events — Critical Filter](images/security-events-critical-filter.png)

Filtered event view focused on critical security events for analyst triage.

## AI Detection Lab

### Fraud Detection — Normal Transaction

![Fraud Detection — Normal Transaction](images/ai-detection-fraud-normal.png)

Fraud module returning a low-risk result for a normal transaction profile.

### Fraud Detection — Fraud Detected

![Fraud Detection — Fraud Detected](images/ai-detection-fraud-detected.png)

Fraud module returning a suspicious/fraud result based on transaction risk features.

### Intrusion Detection — Normal Traffic

![Intrusion Detection — Normal Traffic](images/ai-detection-intrusion-normal.png)

Intrusion detection module returning a normal traffic decision.

### Intrusion Detection — Attack Detected

![Intrusion Detection — Attack Detected](images/ai-detection-intrusion-detected.png)

Intrusion module detecting suspicious network behavior and generating event/alert identifiers.

### Autoencoder — Normal Traffic

![Autoencoder — Normal Traffic](images/ai-detection-autoencoder-normal.png)

Autoencoder anomaly module returning a normal network traffic decision.

### Autoencoder — High-Risk Anomaly

![Autoencoder — High-Risk Anomaly](images/ai-detection-autoencoder-anomaly-high.png)

Autoencoder result with anomaly score, reconstruction error, threshold, severity and generated alert identifiers.

### Autoencoder — Critical Anomaly

![Autoencoder — Critical Anomaly](images/ai-detection-autoencoder-anomaly-critical.png)

Deep learning anomaly detection identifying highly abnormal network behavior.

## Swagger API examples

### Swagger — Auth and Biometric Endpoints

![Swagger — Auth and Biometric Endpoints](images/swagger-auth-biometric-endpoints.png)

FastAPI Swagger section for registration, login, biometric enrollment and biometric verification endpoints.

### Swagger — Alerts API

![Swagger — Alerts API](images/swagger_alerts.png)

Alerts API endpoints used for alert listing, lifecycle updates and analyst workflow.

### Swagger — Alert Explanation Provider

![Swagger — Alert Explanation Provider](images/swagger_alert_explanation_rule_based.png)

Rule-based alert explanation endpoint and response contract for SOC analyst support.

### Swagger — Intrusion Normal Example

![Swagger — Intrusion Normal Example](images/swagger_intrusion_normal.png)

Swagger request/response example for normal network traffic.

### Swagger — Intrusion Attack Example

![Swagger — Intrusion Attack Example](images/swagger_intrusion_attack.png)

Swagger request/response example for suspicious network traffic detected by intrusion logic.

### Swagger — Autoencoder Normal Example

![Swagger — Autoencoder Normal Example](images/swagger_autoencoder_normal.png)

Swagger request/response example for normal traffic sent to the autoencoder endpoint.

### Swagger — Autoencoder Attack Example

![Swagger — Autoencoder Attack Example](images/swagger_autoencoder_attack.png)

Swagger request/response example for abnormal traffic sent to the autoencoder endpoint.

### Swagger — Autoencoder Alert Response

![Swagger — Autoencoder Alert Response](images/swagger_autoencoder_alert_response.png)

Autoencoder API response including anomaly score, severity, risk score, event ID and alert ID.

## Docker and tests

### Docker Clean Reset

![Docker Clean Reset](images/docker-clean-reset.png)

Full local reset removing containers, PostgreSQL volume and Docker network before a fresh startup.

### Docker Fresh Startup

![Docker Fresh Startup](images/docker-fresh-startup.png)

Fresh Docker startup rebuilding backend/frontend, creating PostgreSQL data and streaming application logs.

### Backend Tests — 39 Passed

![Backend Tests — 39 Passed](images/backend-tests-39-passed.png)

Full backend test suite running inside Docker with authentication, RBAC, alerts, detection and provider tests.

### Pytest — Core API Tests

![Pytest — Core API Tests](images/pytest_core_api_tests.png)

Core API test run covering health, authentication protection and baseline API behavior.

### Pytest — Auth and RBAC

![Pytest — Auth and RBAC](images/pytest_auth_rbac_14_passed.png)

Focused test run covering registration, login, current user and admin-only access.

### Pytest — Alerts Lifecycle

![Pytest — Alerts Lifecycle](images/pytest_alerts_lifecycle_20_passed.png)

Focused test run covering alert listing, closing, status validation and role permissions.

### Pytest — Alert Explanations

![Pytest — Alert Explanations](images/pytest_alert_explanations_30_passed.png)

Focused test run covering rule-based and provider-backed alert explanation behavior.

### Pytest — Detection Endpoints

![Pytest — Detection Endpoints](images/pytest_detection_endpoints_26_passed.png)

Focused test run covering intrusion and autoencoder detection endpoint behavior.

### Pytest — Provider Unit Tests

![Pytest — Provider Unit Tests](images/pytest_provider_unit_tests_34_passed.png)

Unit tests for rule-based and OpenAI alert explanation provider factory behavior.
