# API Examples

This document presents the main ThreatLens AI API areas and example flows.

The API is available through FastAPI Swagger UI:

```text
http://localhost:8000/docs
```

---

## Authentication and biometric MFA

Main endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register user and select MFA method |
| `POST` | `/auth/login` | Password login and MFA decision |
| `POST` | `/auth/biometric/enroll` | Submit face/voice samples for enrollment |
| `POST` | `/auth/biometric/verify` | Submit fresh face/voice samples for login verification |

Swagger view:

![Swagger Auth Biometric Endpoints](images/swagger-auth-biometric-endpoints.png)

### Registration request

```json
{
  "email": "demo-camera@test.com",
  "password": "password123",
  "mfa_method": "camera"
}
```

Supported MFA methods:

```text
password
camera
camera_voice
```

### Login response requiring biometric verification

```json
{
  "access_token": null,
  "token_type": "bearer",
  "requires_biometric_verification": true,
  "requires_biometric_enrollment": false,
  "mfa_method": "camera_voice",
  "biometric_challenge_token": "...",
  "biometric_enrollment_token": null
}
```

### Biometric enrollment request

```json
{
  "enrollment_token": "...",
  "face_sample": "data:image/jpeg;base64,...",
  "voice_sample": "data:audio/webm;base64,..."
}
```

### Biometric verification request

```json
{
  "challenge_token": "...",
  "face_sample": "data:image/jpeg;base64,...",
  "voice_sample": "data:audio/webm;base64,..."
}
```

Current biometric note:

> The current API validates real camera/audio sample presence and format, then stores hashed MVP credentials. Production-grade face/speaker matching is planned as future work.

---

## Fraud detection

Endpoint:

```http
POST /fraud/check
```

Frontend result:

![Fraud Detection](images/ai-detection-fraud-detected.png)

Example response:

```json
{
  "fraud": true,
  "score": -0.08004569508843717
}
```

---

## Intrusion detection

Endpoint:

```http
POST /intrusion/check
```

Frontend result:

![Intrusion Detection](images/ai-detection-intrusion-detected.png)

Example response:

```json
{
  "intrusion": true,
  "attack_probability": 0.17821889845283295,
  "detection_source": "rule_engine",
  "detection_reason": "Possible packet flood attack",
  "event_id": 7,
  "alert_id": 7
}
```

The endpoint combines:

- feature engineering
- RandomForest model output
- rule-based cybersecurity detection
- automatic security event creation
- automatic alert creation

---

## Autoencoder anomaly detection

Endpoint:

```http
POST /autoencoder/check
```

Frontend result:

![Autoencoder Critical Anomaly](images/ai-detection-autoencoder-anomaly-critical.png)

Example response:

```json
{
  "anomaly": true,
  "anomaly_score": 100,
  "raw_anomaly_score": 24661.478604613327,
  "reconstruction_error": 337.98382654478337,
  "threshold": 0.013704929536607673,
  "severity": "critical",
  "risk_score": 100,
  "event_id": 10,
  "alert_id": 10
}
```

The endpoint provides:

- anomaly decision
- anomaly score
- raw anomaly score
- reconstruction error
- threshold
- severity
- risk score
- generated event ID
- generated alert ID

---

## Security events

Endpoint:

```http
GET /events/
```

Frontend view:

![Security Events](images/security-events.png)

The security events view supports filtering by:

- event type
- severity
- source IP
- limit

---

## Alerts and explanations

Endpoints:

```http
GET /alerts/
PATCH /alerts/{alert_id}
POST /alerts/{alert_id}/explain
```

Frontend view:

![Alerts Explanation](images/alerts-explanation.png)

The explanation response supports SOC-style analysis:

- summary
- severity explanation
- possible causes
- recommended actions

---

## Backend logs

Example Docker logs showing biometric enrollment, verification and authenticated dashboard requests:

![Backend Biometric Flow Logs](images/backend-biometric-flow-logs.png)

---

## Additional API screenshots

The following screenshots document additional API and frontend states that are useful during portfolio review and technical discussion.

### Alerts API

![Swagger Alerts API](images/swagger_alerts.png)

Swagger view of alert-related API endpoints used by the SOC/SIEM alert workflow.

### Rule-based alert explanation

![Swagger Alert Explanation Rule Based](images/swagger_alert_explanation_rule_based.png)

Rule-based alert explanation provider response contract used for deterministic local explanations.

### Intrusion endpoint — normal traffic

![Swagger Intrusion Normal](images/swagger_intrusion_normal.png)

Swagger example for normal network traffic sent to the intrusion detection endpoint.

### Intrusion endpoint — attack traffic

![Swagger Intrusion Attack](images/swagger_intrusion_attack.png)

Swagger example for suspicious network traffic detected by the intrusion pipeline.

### Autoencoder endpoint — normal traffic

![Swagger Autoencoder Normal](images/swagger_autoencoder_normal.png)

Swagger example for normal traffic processed by the autoencoder endpoint.

### Autoencoder endpoint — attack/anomaly traffic

![Swagger Autoencoder Attack](images/swagger_autoencoder_attack.png)

Swagger example for abnormal traffic processed by the autoencoder endpoint.

### Autoencoder alert response

![Swagger Autoencoder Alert Response](images/swagger_autoencoder_alert_response.png)

Autoencoder response containing anomaly score, reconstruction error, severity, risk score, event ID and alert ID.
