"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Model Training Script: Student Academic Risk Predictor (Scikit-Learn)
"""

import os
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
import joblib


def generate_synthetic_academic_dataset(num_samples: int = 5000, random_state: int = 42):
    """
    Generates realistic synthetic institutional student performance datasets.
    Features:
      0. cumulative_attendance_pct
      1. attendance_delta_3wk
      2. internal_exam_avg
      3. internal_exam_variance
      4. assignment_completion_pct
      5. assignment_ontime_ratio
      6. fee_overdue_flag
      7. library_borrow_count
    """
    np.random.seed(random_state)

    # 1. Attendance (Bimodal distribution)
    attendance = np.clip(np.random.normal(loc=76.0, scale=14.0, size=num_samples), 20.0, 100.0)

    # 2. Attendance Delta 3-Week (% change)
    delta_att = np.clip(np.random.normal(loc=-1.5, scale=5.0, size=num_samples), -30.0, 20.0)

    # 3. Internal Exam Marks Average
    # Marks correlate moderately with attendance
    exam_avg = np.clip(0.6 * attendance + np.random.normal(loc=15.0, scale=12.0, size=num_samples), 5.0, 98.0)

    # 4. Exam Variance across subjects
    exam_var = np.clip(np.random.exponential(scale=10.0, size=num_samples), 0.5, 45.0)

    # 5. Assignment Completion %
    assign_comp = np.clip(0.7 * attendance + np.random.normal(loc=20.0, scale=10.0, size=num_samples), 0.0, 100.0)

    # 6. Assignment On-Time Ratio
    assign_ontime = np.clip(assign_comp / 100.0 - np.random.uniform(0.0, 0.25, size=num_samples), 0.0, 1.0)

    # 7. Fee Overdue Flag (binary 0 or 1)
    fee_overdue = np.random.choice([0, 1], size=num_samples, p=[0.82, 0.18])

    # 8. Library Borrow Count
    lib_count = np.clip(np.random.poisson(lam=2.5, size=num_samples), 0, 15)

    X = np.column_stack([
        attendance,
        delta_att,
        exam_avg,
        exam_var,
        assign_comp,
        assign_ontime,
        fee_overdue,
        lib_count
    ])

    # Deterministic Institutional Risk Formulation
    # Class 0: LOW, Class 1: MODERATE, Class 2: HIGH, Class 3: CRITICAL
    y = np.zeros(num_samples, dtype=int)
    for i in range(num_samples):
        att = X[i, 0]
        d_att = X[i, 1]
        marks = X[i, 2]
        comp = X[i, 4]
        fee = X[i, 6]

        # Multi-factor risk scoring heuristic
        risk_points = 0
        if att < 60.0:
            risk_points += 4
        elif att < 75.0:
            risk_points += 2
        elif att < 80.0:
            risk_points += 1

        if marks < 40.0:
            risk_points += 4
        elif marks < 55.0:
            risk_points += 2
        elif marks < 65.0:
            risk_points += 1

        if d_att < -5.0:
            risk_points += 1
        if comp < 60.0:
            risk_points += 2
        if fee == 1:
            risk_points += 1

        if risk_points >= 7:
            y[i] = 3  # CRITICAL
        elif risk_points >= 4:
            y[i] = 2  # HIGH
        elif risk_points >= 2:
            y[i] = 1  # MODERATE
        else:
            y[i] = 0  # LOW

    return X, y


def train_and_save_model():
    print("1. Generating synthetic institutional student dataset (N=6000)...")
    X, y = generate_synthetic_academic_dataset(num_samples=6000)

    feature_names = [
        "cumulative_attendance_pct",
        "attendance_delta_3wk",
        "internal_exam_avg",
        "internal_exam_variance",
        "assignment_completion_pct",
        "assignment_ontime_ratio",
        "fee_overdue_flag",
        "library_borrow_count"
    ]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    print("2. Training Random Forest Classifier...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=12,
        min_samples_split=5,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"3. Model Evaluation: Accuracy = {acc * 100:.2f}%")
    print("\nClassification Report:\n", classification_report(y_test, y_pred, target_names=["LOW", "MODERATE", "HIGH", "CRITICAL"]))

    # Output directory
    output_dir = os.path.join(os.path.dirname(__file__), "..", "models")
    os.makedirs(output_dir, exist_ok=True)
    model_path = os.path.join(output_dir, "risk_classifier.joblib")

    artifact = {
        "model": model,
        "feature_names": feature_names,
        "class_names": ["LOW", "MODERATE", "HIGH", "CRITICAL"],
        "accuracy": acc
    }

    joblib.dump(artifact, model_path)
    print(f"4. Serialized model artifact saved to: {model_path}")
    return model_path


if __name__ == "__main__":
    train_and_save_model()

