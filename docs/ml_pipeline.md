# ML Pipeline

ThreatLens AI contains multiple AI/ML detection modules used inside a cybersecurity workflow.

The main idea is not only to return model predictions, but to convert suspicious results into security events and alerts that can be reviewed from the SOC/SIEM-style dashboard.

---

## Detection modules

| Module | Approach | Purpose |
|---|---|---|
| Fraud detection | IsolationForest / anomaly detection | suspicious transaction scoring |
| Intrusion detection | RandomForest + rule engine | suspicious network traffic detection |
| Autoencoder anomaly detection | TensorFlow/Keras Autoencoder | deep learning anomaly detection |
| Alert explanation | rule-based provider + OpenAI provider foundation | analyst-facing explanation |

---

## Fraud detection flow

```text
Simplified transaction form
  ↓
Feature mapping to model input
  ↓
Fraud model inference
  ↓
Score / fraud flag
  ↓
Frontend result panel
```

Frontend example:

![Fraud Detection](images/ai-detection-fraud-detected.png)

Training dataset:

```text
Credit Card Fraud Detection
https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud
```

Expected local path:

```text
backend/ml/data/creditcard.csv
```

Training:

```bash
cd backend
python ml/training/train_fraud.py
```

---

## Intrusion detection flow

```text
Network traffic input
  ↓
Feature engineering
  ↓
RandomForest prediction
  ↓
Rule-based security checks
  ↓
Intrusion decision
  ↓
SecurityEvent
  ↓
Alert
```

Frontend example:

![Intrusion Detection](images/ai-detection-intrusion-detected.png)

Training dataset:

```text
CICIDS Collection
https://www.kaggle.com/datasets/dhoogla/cicidscollection
```

Expected local path:

```text
backend/ml/data/cicids/cic-collection.parquet
```

Training:

```bash
cd backend
python ml/training/network/train_cicids_supervised_model.py
```

---

## Autoencoder anomaly detection flow

```text
Network traffic input
  ↓
Feature engineering
  ↓
Scaler
  ↓
Autoencoder inference
  ↓
Reconstruction error
  ↓
Threshold comparison
  ↓
Anomaly score
  ↓
Severity and risk score
  ↓
SecurityEvent
  ↓
Alert
```

Frontend examples:

![Autoencoder High Anomaly](images/ai-detection-autoencoder-anomaly-high.png)

![Autoencoder Critical Anomaly](images/ai-detection-autoencoder-anomaly-critical.png)

Training:

```bash
cd backend
python ml/training/network/train_cicids_autoencoder.py
```

Expected artifacts:

```text
backend/ml/models/network/cicids_autoencoder.keras
backend/ml/models/network/cicids_autoencoder_scaler.pkl
backend/ml/models/network/cicids_autoencoder_threshold.pkl
```

---

## Alert creation

Detection modules can create:

- `SecurityEvent`
- `Alert`
- severity
- risk score
- detection reason
- event ID
- alert ID

This connects the ML layer with the SOC/SIEM workflow.

---

## Alert explanation providers

ThreatLens AI uses a provider-based alert explanation architecture.

Current providers:

| Provider | Purpose |
|---|---|
| `rule_based` | deterministic explanation provider used by default |
| `openai` | LLM provider foundation for future AI-assisted explanations |

The default provider keeps local development deterministic and testable.

Configuration example:

```env
ALERT_EXPLANATION_PROVIDER=rule_based
OPENAI_API_KEY=
OPENAI_ALERT_MODEL=gpt-4o-mini
```

Frontend example:

![Alerts Explanation](images/alerts-explanation.png)

---

## Future ML improvements

Planned work:

- model versioning
- model registry
- dataset versioning
- experiment tracking
- drift detection
- confusion matrix / ROC / AUC reporting
- better threshold tuning
- explainable AI
- MITRE ATT&CK mapping
- LLM/RAG-based analyst assistant

---

## Normal vs suspicious frontend examples

The AI Detection Lab includes both normal and suspicious presets so the detection behavior can be reviewed visually.

### Fraud detection — normal transaction

![Fraud Detection Normal](images/ai-detection-fraud-normal.png)

Normal transaction profile with low-risk fraud output.

### Fraud detection — suspicious transaction

![Fraud Detection Detected](images/ai-detection-fraud-detected.png)

High-risk transaction profile producing a fraud detection result.

### Intrusion detection — normal traffic

![Intrusion Detection Normal](images/ai-detection-intrusion-normal.png)

Normal network traffic profile that does not cross the intrusion threshold.

### Intrusion detection — suspicious traffic

![Intrusion Detection Detected](images/ai-detection-intrusion-detected.png)

Suspicious network traffic creating a security event and alert.

### Autoencoder anomaly detection — normal traffic

![Autoencoder Normal](images/ai-detection-autoencoder-normal.png)

Normal traffic processed by the autoencoder anomaly model.

### Autoencoder anomaly detection — high-risk anomaly

![Autoencoder High-Risk Anomaly](images/ai-detection-autoencoder-anomaly-high.png)

High-risk anomaly result with anomaly score, reconstruction error and generated alert identifiers.

### Autoencoder anomaly detection — critical anomaly

![Autoencoder Critical Anomaly](images/ai-detection-autoencoder-anomaly-critical.png)

Critical anomaly result generated from extremely abnormal network traffic input.
