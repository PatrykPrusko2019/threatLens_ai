# Datasets

ThreatLens AI uses public datasets for fraud detection, intrusion detection and anomaly detection research.

Raw datasets are not committed to this repository because of file size and licensing constraints.

The project can run in demo mode with prepared model artifacts. Raw datasets are needed only if you want to retrain models.

---

## Dataset 1 — Credit Card Fraud Detection

### Purpose

Used for:

- fraud detection
- transaction anomaly detection
- financial risk scoring
- binary classification / anomaly experiments

### Source

```text
https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud
```

### Expected local path

```text
backend/ml/data/creditcard.csv
```

### Download with Kaggle CLI

Install and configure Kaggle API first:

```bash
pip install kaggle
```

Then place your Kaggle token in:

```text
~/.kaggle/kaggle.json
```

Download:

```bash
mkdir -p backend/ml/data
kaggle datasets download -d mlg-ulb/creditcardfraud -p backend/ml/data --unzip
```

The expected file is:

```text
backend/ml/data/creditcard.csv
```

### Features

The dataset contains:

- PCA-transformed features `V1` to `V28`
- transaction amount
- transaction time
- fraud label

Labels:

```text
0 = legitimate transaction
1 = fraudulent transaction
```

### Training script

From the backend directory:

```bash
cd backend
python ml/training/train_fraud.py
```

Optional evaluation:

```bash
python ml/training/evaluate_fraud_model.py
```

Expected artifact:

```text
backend/ml/models/fraud_model.pkl
```

---

## Dataset 2 — CICIDS Collection

### Purpose

Used for:

- network intrusion detection
- supervised attack classification
- autoencoder anomaly detection
- network traffic experiments
- security event generation

### Source

```text
https://www.kaggle.com/datasets/dhoogla/cicidscollection
```

### Expected local path

The current training scripts expect a prepared parquet file:

```text
backend/ml/data/cicids/cic-collection.parquet
```

### Download with Kaggle CLI

```bash
mkdir -p backend/ml/data/cicids
kaggle datasets download -d dhoogla/cicidscollection -p backend/ml/data/cicids --unzip
```

Depending on the exact downloaded files, you may need to convert or rename the prepared dataset to:

```text
backend/ml/data/cicids/cic-collection.parquet
```

### Typical feature categories

- packet statistics
- flow duration
- packet sizes
- traffic rates
- protocol information
- timing statistics
- benign/malicious labels

### Training scripts

From the backend directory:

```bash
cd backend
```

Supervised RandomForest intrusion model:

```bash
python ml/training/network/train_cicids_supervised_model.py
```

Autoencoder anomaly detection model:

```bash
python ml/training/network/train_cicids_autoencoder.py
```

Additional network model experiments:

```bash
python ml/training/network/train_cicids_model.py
```

Expected artifacts:

```text
backend/ml/models/network/cicids_random_forest_model.pkl
backend/ml/models/network/cicids_autoencoder.keras
backend/ml/models/network/cicids_autoencoder_scaler.pkl
backend/ml/models/network/cicids_autoencoder_threshold.pkl
```

---

## Preparing models for Docker and CI

The project includes a helper script used during Docker startup:

```bash
cd backend
python scripts/prepare_models.py
```

The startup script prepares ML model artifacts so the application can run without downloading raw datasets every time.

---

## Important notes

- Raw datasets are intentionally excluded from Git.
- Model artifacts used for demo/CI are prepared separately.
- Docker startup should not depend on Kaggle downloads.
- Retraining is an optional developer workflow.
- Future versions may add dataset versioning and experiment tracking.
