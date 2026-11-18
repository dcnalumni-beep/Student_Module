"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Predictive Student Risk Scoring Service (Scikit-Learn Inference & Explainability)
"""

import os
from datetime import datetime
import numpy as np
import joblib
from app.config import settings
from app.models.pydantic_schemas import (
    StudentRiskInput,
    StudentRiskOutput,
    RiskFeatureContribution
)

# Global model cache
_MODEL_ARTIFACT = None


def get_model():
    global _MODEL_ARTIFACT
    if _MODEL_ARTIFACT is None:
        if not os.path.exists(settings.MODEL_PATH):
            raise FileNotFoundError(f"Model artifact not found at {settings.MODEL_PATH}. Train model first.")
        _MODEL_ARTIFACT = joblib.load(settings.MODEL_PATH)
    return _MODEL_ARTIFACT


def predict_student_risk(input_data: StudentRiskInput) -> StudentRiskOutput:
    artifact = get_model()
    model = artifact["model"]
    feature_names = artifact["feature_names"]
    class_names = artifact["class_names"]

    # Form feature array
    features = np.array([[
        input_data.cumulative_attendance_pct,
        input_data.attendance_delta_3wk,
        input_data.internal_exam_avg,
        input_data.internal_exam_variance,
        input_data.assignment_completion_pct,
        input_data.assignment_ontime_ratio,
        input_data.fee_overdue_flag,
        input_data.library_borrow_count
    ]], dtype=float)

    # Class probabilities
    probabilities = model.predict_proba(features)[0]
    predicted_class_idx = int(np.argmax(probabilities))
    risk_level = class_names[predicted_class_idx]

    # Continuous risk probability score [0.0, 1.0]
    # Weighted expectation across risk severity
    weights = [0.05, 0.45, 0.75, 1.0]
    risk_score = float(np.clip(np.sum(probabilities * weights), 0.0, 1.0))

    # Feature importances & directional contribution analysis
    importances = model.feature_importances_
    contributions = []

    # Benchmarks for positive vs negative impact
    benchmarks = {
        "cumulative_attendance_pct": 75.0,
        "attendance_delta_3wk": 0.0,
        "internal_exam_avg": 50.0,
        "internal_exam_variance": 15.0,
        "assignment_completion_pct": 75.0,
        "assignment_ontime_ratio": 0.8,
        "fee_overdue_flag": 0,
        "library_borrow_count": 2
    }

    descriptions = {
        "cumulative_attendance_pct": "Subject attendance rate",
        "attendance_delta_3wk": "3-week attendance momentum",
        "internal_exam_avg": "Internal assessment grade average",
        "internal_exam_variance": "Consistency across test papers",
        "assignment_completion_pct": "Coursework submission rate",
        "assignment_ontime_ratio": "Punctuality of submissions",
        "fee_overdue_flag": "Administrative financial status",
        "library_borrow_count": "Academic reference engagement"
    }

    feature_values = [
        input_data.cumulative_attendance_pct,
        input_data.attendance_delta_3wk,
        input_data.internal_exam_avg,
        input_data.internal_exam_variance,
        input_data.assignment_completion_pct,
        input_data.assignment_ontime_ratio,
        input_data.fee_overdue_flag,
        input_data.library_borrow_count
    ]

    for name, val, imp in zip(feature_names, feature_values, importances):
        bm = benchmarks[name]
        if name in ["cumulative_attendance_pct", "internal_exam_avg", "assignment_completion_pct", "assignment_ontime_ratio", "library_borrow_count"]:
            impact = "ELEVATES_RISK" if val < bm else "LOWERS_RISK"
        elif name == "attendance_delta_3wk":
            impact = "ELEVATES_RISK" if val < -3.0 else ("LOWERS_RISK" if val > 2.0 else "NEUTRAL")
        elif name == "fee_overdue_flag":
            impact = "ELEVATES_RISK" if val == 1 else "NEUTRAL"
        else:
            impact = "ELEVATES_RISK" if val > bm else "NEUTRAL"

        contributions.append(RiskFeatureContribution(
            feature_name=name,
            value=float(val),
            impact=impact,
            weight=round(float(imp), 4),
            description=descriptions.get(name, name)
        ))

    # Sort contributions by importance weight
    contributions.sort(key=lambda c: c.weight, reverse=True)

    # Actionable human-in-the-loop recommendations
    recommendations = []
    if input_data.cumulative_attendance_pct < 75.0:
        recommendations.append(
            f"Attendance is at {input_data.cumulative_attendance_pct:.1f}% (below statutory 75% threshold). Schedule mandatory faculty mentor counseling."
        )
    if input_data.attendance_delta_3wk < -5.0:
        recommendations.append(
            f"Attendance declined by {abs(input_data.attendance_delta_3wk):.1f}% over the last 3 weeks. Investigate potential personal or medical causes."
        )
    if input_data.internal_exam_avg < 50.0:
        recommendations.append(
            f"Average test performance ({input_data.internal_exam_avg:.1f}%) is below course proficiency. Recommend remedial tutorials."
        )
    if input_data.assignment_completion_pct < 70.0:
        recommendations.append(
            "Coursework submission rate is low. Assign peer study group to improve submission consistency."
        )
    if input_data.fee_overdue_flag == 1:
        recommendations.append(
            "Student has outstanding institutional fee dues. Administrative follow-up or concession review recommended."
        )

    if not recommendations:
        recommendations.append("Academic progression is satisfactory. Maintain current study routine.")

    return StudentRiskOutput(
        student_uuid=input_data.student_uuid,
        risk_score=round(risk_score, 4),
        risk_level=risk_level,
        primary_contributing_factors=contributions[:5],
        recommendations=recommendations,
        generated_at=datetime.utcnow().isoformat()
    )

