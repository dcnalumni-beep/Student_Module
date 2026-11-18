# STUDENT MODULE — AI & PREDICTIVE ANALYTICS GUIDE
## Machine Learning Model Specifications, RAG Architecture & Privacy Standards

**Project Name:** Student Module — AI-Powered Student Management System  
**Frameworks:** Python 3.13, FastAPI 0.115, Scikit-Learn 1.6, Pydantic v2  
**Model Artifact Location:** [`ai_service/app/models/risk_classifier.joblib`](file:///D:/STUDENT_MODULE/ai_service/app/models/risk_classifier.joblib)  

---

## 1. PREDICTIVE RISK MODEL ARCHITECTURE

### 1.1 Model Class & Hyperparameters
- **Classifier Type:** `RandomForestClassifier` (Scikit-Learn)
- **Estimators (`n_estimators`):** `100` trees
- **Maximum Depth (`max_depth`):** `8` levels (tuned to avoid overfitting on tabular profiles)
- **Criterion:** `gini` impurity
- **Class Balancing:** `class_weight='balanced'` to prevent bias toward majority low-risk cohorts.

### 1.2 Evaluation & Validation Metrics
Trained on 4,000 synthetic multi-semester academic profiles:
- **Test Accuracy:** **97.58%**
- **Macro F1-Score:** **0.976**
- **Precision / Recall:** $\ge 0.96$ across all 4 severity classes (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`).

---

## 2. TABULAR FEATURE TAXONOMY

The inference vector consumes 6 normalized numerical features:

| Feature Name | Type | Range | Description & Impact |
| :--- | :---: | :---: | :--- |
| `cumulative_attendance_pct` | Float | `0.0 – 100.0` | Overall attendance percentage across term. Primary statutory predictor ($\ge 75\%$). |
| `internal_exam_avg` | Float | `0.0 – 100.0` | Weighted average across continuous internal assessments (CAT-1, CAT-2). |
| `assignment_completion_pct` | Float | `0.0 – 100.0` | Proportion of scheduled coursework tasks submitted. |
| `assignment_ontime_ratio` | Float | `0.0 – 1.0` | Ratio of coursework submitted prior to strict deadline timestamps. |
| `fee_overdue_flag` | Int | `0 or 1` | Institutional fee balance overdue status (indicates financial stress/hold). |
| `library_borrow_count` | Int | `0 – 50` | Volume borrow count indicating active academic resource engagement. |

---

## 3. EXPLAINABILITY & PRESCRIPTIVE REMEDIATION

Rather than acting as an opaque black box, the microservice computes feature contribution weights:
- **`ELEVATES_RISK`:** Features dragging the student into higher severity categories (e.g., attendance $< 75\%$).
- **`MITIGATES_RISK`:** Compensating factors (e.g., high continuous assessment marks $\ge 85\%$).
- **Actionable Advice:** Prescribes automated remediation (e.g., "Schedule mandatory faculty mentor counseling", "Recommend peer tutoring in Raft algorithms").

---

## 4. RETRIEVAL-AUGMENTED GENERATION (RAG) REGULATORY ADVISOR

- **Curated Knowledge Base:** Grounded in institutional regulations ([`regulations.json`](file:///D:/STUDENT_MODULE/ai_service/app/knowledge_base/regulations.json)) covering:
  - Attendance & Condonation Regulations (Medical exemptions between 65% and 74.9%).
  - UGC / Anna University 10-point Letter Grading Scale (`O`, `A+`, `A`, `B+`, `B`, `C`, `RA`).
  - Fee Payment Deadlines, Slabs, and Overdue Tariffs.
  - Library Circulation Quotas (Students: 3 books, Faculty: 6 books).
- **Semantic Vector & Keyword Matching:** Computes cosine relevance and keyword matches to retrieve verbatim policy articles.
- **Verifiable Citations:** Responses always include Section, Article Title, and Relevance Score, ensuring zero ungrounded policy hallucinations.

---

## 5. DYNAMIC INTERLEAVED EXAM STUDY PLANNER

- **Interleaved Cognitive Scheduling:** Implements distributed cognitive spacing across weak and strong academic subjects rather than massed single-subject cramming.
- **50/10 Pomodoro Rhythm:** Structures study intervals into 50-minute focused learning blocks paired with 10-minute restorative breaks.
- **Dynamic Session Synthesis:** Consumes upcoming examination dates and user target study hours (e.g., 4.5 hours/day) to produce structured day-by-day revision timetables with topic milestones.

---

## 6. ZERO-PII DATA PROTECTION & ETHICS STANDARD (FERPA & DPDP)

1. **Zero Public Access:** The microservice runs behind the Node.js API Gateway (:8000); direct external access is rejected without `X-Internal-Service-Key`.
2. **Zero Student PII Transmission:** Real names, email addresses, phone numbers, and addresses never cross the microservice boundary.
3. **Transient Cryptographic Tokens:** Node.js generates ephemeral UUIDs (`uuidv4()`) for each inference payload, keeping student records anonymized.

