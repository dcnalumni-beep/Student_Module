"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Personalized Exam Revision & Study Planning Service
"""

from datetime import datetime, timedelta
from typing import List
from app.models.pydantic_schemas import (
    StudyPlanRequest,
    StudyPlanResponse,
    DailyPlan,
    DayStudySession
)


def generate_personalized_study_plan(req: StudyPlanRequest) -> StudyPlanResponse:
    total_days = 7
    daily_hours = req.daily_study_hours
    start_date = datetime.utcnow()

    # Sort subjects by priority and need (lower score = higher revision need)
    # Priority weight: HIGH=3, MEDIUM=2, LOW=1
    def subject_weight(s):
        p_weight = 3 if s.priority == "HIGH" else (2 if s.priority == "MEDIUM" else 1)
        score_gap = max(0.0, 100.0 - s.current_score) / 25.0
        return p_weight + score_gap

    sorted_subjects = sorted(req.subjects, key=subject_weight, reverse=True)
    if not sorted_subjects:
        sorted_subjects = req.subjects

    daily_plans: List[DailyPlan] = []

    activity_cycle = [
        ("CORE_CONCEPTS", "In-depth review of lecture notes, formulas, and fundamental theorems."),
        ("PRACTICE_PROBLEMS", "Solve textbook exercises, numerical problems, and past paper questions."),
        ("REVISION", "Spaced repetition review and summary flashcard reinforcement."),
        ("MOCK_TEST", "Timed self-assessment test simulating exam conditions.")
    ]

    for day_idx in range(1, total_days + 1):
        plan_date = (start_date + timedelta(days=day_idx)).strftime("%Y-%m-%d")
        sessions: List[DayStudySession] = []

        # Allocate hours across 2 or 3 subjects per day to leverage interleaving effect
        num_sessions = 2 if daily_hours <= 4.0 else 3
        session_hours = round(daily_hours / num_sessions, 1)

        for s_idx in range(num_sessions):
            subject = sorted_subjects[(day_idx + s_idx) % len(sorted_subjects)]
            act_type, act_desc = activity_cycle[(day_idx + s_idx) % len(activity_cycle)]

            topic_note = f"Module {((day_idx + s_idx) % 5) + 1} Key Concepts & Problem Sets"
            if req.weak_topics and s_idx == 0:
                topic_note = f"Targeted weak area: {req.weak_topics[(day_idx - 1) % len(req.weak_topics)]}"

            sessions.append(DayStudySession(
                subject_code=subject.subject_code,
                subject_name=subject.subject_name,
                duration_hours=session_hours,
                topic=topic_note,
                activity_type=act_type,
                focus_notes=act_desc
            ))

        actual_total = sum(s.duration_hours for s in sessions)
        daily_plans.append(DailyPlan(
            day=day_idx,
            date=plan_date,
            total_hours=round(actual_total, 1),
            sessions=sessions
        ))

    strategic_advice = [
        "Employ the 50/10 Pomodoro technique: 50 minutes of deep focus followed by a 10-minute active break.",
        "Practice Active Recall by testing yourself without looking at the textbook before reading the solutions.",
        "Ensure 7 to 8 hours of sleep per night for optimal memory consolidation prior to examinations."
    ]

    return StudyPlanResponse(
        student_uuid=req.student_uuid,
        daily_study_hours=req.daily_study_hours,
        total_days=total_days,
        schedule=daily_plans,
        strategic_advice=strategic_advice
    )

