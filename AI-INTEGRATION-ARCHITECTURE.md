# STUDENT MODULE — AI INTEGRATION ARCHITECTURE SPECIFICATION

**System Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 1 Approved Master Architecture)  
**Core Technologies:** Python (3.11+), FastAPI, Scikit-learn, Sentence-Transformers, ChromaDB / FAISS, Google Gemini API  

---

## 1. ARCHITECTURAL OVERVIEW & DECOUPLED MICROSERVICE DESIGN

The AI capabilities of the Student Module are decoupled into a dedicated Python microservice (`ai_services/`) running independently on port `8000`.

```mermaid
graph TD
    NodeBackend[Node.js / Express Core Backend] -- "Sanitized Payload (Internal mTLS / Token)" --> FastAPI[Python FastAPI AI Microservice]
    
    subgraph "AI Subsystems"
        FastAPI --> ML[Scikit-learn Predictive Risk Engine]
        FastAPI --> RAG[RAG Pipeline: Sentence-Transformers + ChromaDB]
        FastAPI --> LLM[Google Gemini 1.5 API Integration]
    end

    RAG --> DocStore[(Institutional Regulations & Syllabus Store)]
    ML --> ModelStore[(Pretrained Classifier Models)]
```

### 1.1 Strict Security & Data Isolation Policy
1. **Zero Raw Database Access:** The AI microservice has **NO** direct connection to the MySQL `studentmodule_db`. It possesses no database credentials and executes no SQL queries.
2. **PII Sanitization Barrier:** All requests originate from the Node.js backend. Before dispatching requests to the AI service, the Node.js layer scrubs all Personally Identifiable Information (PII) including student names, phone numbers, parent names, email addresses, and national IDs. Students are referenced strictly by transient synthetic UUIDs.
3. **Internal Authentication:** The AI service exposes private endpoints guarded by mutual TLS (mTLS) and a high-entropy internal token (`X-Internal-Service-Key`).

---

## 2. PREDICTIVE STUDENT RISK SCORING (SCIKIT-LEARN)

### 2.1 Problem Formulation & Objective
To identify students at risk of academic failure, attendance detention, or dropout weeks before mid-semester assessments, enabling proactive mentor intervention.

### 2.2 Model Architecture & Feature Engineering
- **Algorithm:** Gradient Boosting Classifier (`HistGradientBoostingClassifier` / `RandomForestClassifier`) optimized for tabular imbalanced datasets.
- **Input Feature Vector ($X$):**
  1. `cumulative_attendance_pct`: Float $[0.0, 100.0]$.
  2. `attendance_delta_3wk`: Rate of attendance change over the prior 21 days ($\Delta \% / \text{week}$).
  3. `internal_exam_avg`: Average score across internal tests normalized to $[0.0, 100.0]$.
  4. `internal_exam_variance`: Consistency metric across different subjects.
  5. `assignment_completion_pct`: Percentage of assigned tasks submitted.
  6. `assignment_ontime_ratio`: Ratio of on-time submissions to total submissions.
  7. `fee_overdue_flag`: Binary indicator ($0$ or $1$) reflecting pending administrative fee dues.
  8. `library_borrow_count`: Number of academic references checked out in the current semester.
- **Output Predictions ($Y$):**
  - Probability Score: Continuous value $[0.0, 1.0]$.
  - Risk Classification:
    - **LOW RISK:** $[0.0, 0.35)$ — On track, satisfactory performance.
    - **MODERATE RISK:** $[0.35, 0.65)$ — Early warning; advisory triggered.
    - **HIGH RISK:** $[0.65, 0.85)$ — Severe attendance/grade dip; mentor meeting mandated.
    - **CRITICAL RISK:** $[0.85, 1.00]$ — Imminent detention risk; formal escalation.
  - **Explainability:** Model provides feature contribution weights (SHAP values) explaining *why* the student was flagged (e.g., "72% of risk driven by drop in Mathematics attendance").

---

## 3. RETRIEVAL-AUGMENTED GENERATION (RAG) PIPELINE

### 3.1 Institutional Knowledge Base
The RAG pipeline provides grounded, hallucination-free answers regarding institutional regulations:
- University Examination Regulations & Grading Systems.
- Attendance Mandates, Medical Leave Rules & Condonation Bylaws.
- Departmental Syllabi, Course Outcomes, and Prerequisites.
- College Code of Conduct, Library Rules, and Scholarship Criteria.

### 3.2 Ingestion & Vector Retrieval Pipeline
1. **Document Chunking:** Recursive Character Text Splitter breaks source PDFs and markdown texts into semantic chunks of **500 characters** with an overlap of **50 characters**.
2. **Dense Vector Embeddings:** Generated using the lightweight, high-performance `all-MiniLM-L6-v2` Sentence-Transformer model (384-dimensional dense vectors) or Google Vertex AI embeddings.
3. **Vector Database:** Local embedded **ChromaDB** or **FAISS** vector store with cosine similarity index.
4. **Retrieval Mechanics:**
   - Incoming user query is embedded into a 384-d vector.
   - Top $k=4$ most relevant chunks are retrieved based on cosine similarity (threshold $> 0.72$).
   - Retrieved context passages are injected into the Gemini prompt template.

---

## 4. GOOGLE GEMINI LLM API INTEGRATION

### 4.1 Model Selection & Configuration
- **Model:** Google Gemini 1.5 Flash (for sub-second interactive chat and study schedules) and Gemini 1.5 Pro (for deep institutional policy analysis).
- **Temperature:** `0.2` for policy queries and study schedules (high determinism); `0.4` for advisory dialogues.
- **Strict JSON Enforcement:** Utilizing Gemini's native JSON mode (`response_mime_type="application/json"`) with Pydantic schema validation.

### 4.2 Core AI Capabilities

#### A. Personalized Study Planner
- **Endpoint:** `POST /api/v1/ai/study-plan`
- **Input:** Student's registered subjects, pending internal exam timetable, self-identified weak areas, and available daily study hours.
- **Output:** Structured day-by-day revision schedule with suggested topics, resource links from syllabus, and self-test checkpoints.

#### B. Academic Mentor Assistant
- **Endpoint:** `POST /api/v1/ai/chat` (and SSE streaming `GET /api/v1/ai/chat/stream`)
- **System Instructions:** Acts as an empathetic, authoritative academic advisor. Incorporates retrieved institutional rules to answer student questions (e.g., "What is the procedure for attendance condonation on medical grounds?").
- **Safety Guardrails:** Disallows general conversational drift outside academic, curriculum, and institutional topics.

---

## 5. DATA PRIVACY, ETHICS & HUMAN-IN-THE-LOOP GOVERNANCE

### 5.1 Privacy & Compliance Safeguards
- **Zero Retention Policy:** API requests sent to Google Gemini utilize enterprise zero-data-retention terms where prompts and completions are never utilized for model retraining.
- **Encrypted In-Transit:** All microservice traffic uses TLS 1.3.
- **Audit Logging:** Every AI request and response is logged in `ai_request_logs` with latency, token consumption, and safety filter ratings.

### 5.2 Human-in-the-Loop (HITL) Principle
- AI recommendations are strictly advisory.
- **No Automated Adverse Actions:** The AI engine is structurally prohibited from issuing academic penalties, detaining students, or canceling registrations.
- High-risk flags generate an advisory ticket for the designated Faculty Mentor and Head of Department (HOD) to review and conduct an in-person counseling session.

---

## 6. COMPLETE AI MICROSERVICE DIRECTORY STRUCTURE

```text
ai_services/
├── Dockerfile
├── requirements.txt
├── README.md
├── app/
│   ├── main.py
│   ├── config.py
│   ├── api/
│   │   ├── dependencies.py
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   ├── advisory.py
│   │       │   ├── health.py
│   │       │   ├── risk_scoring.py
│   │       │   └── study_planner.py
│   │       └── router.py
│   ├── core/
│   │   ├── exceptions.py
│   │   ├── logging.py
│   │   └── security.py
│   ├── models/
│   │   ├── pydantic_schemas.py
│   │   └── risk_classifier.pkl
│   ├── rag/
│   │   ├── chunker.py
│   │   ├── embedder.py
│   │   ├── retriever.py
│   │   └── vector_store.py
│   ├── services/
│   │   ├── gemini_service.py
│   │   ├── risk_service.py
│   │   └── study_plan_service.py
│   └── knowledge_base/
│       ├── regulations/
│       │   ├── academic_regulations_2026.pdf
│       │   ├── attendance_bylaws.pdf
│       │   └── examination_manual.pdf
│       └── syllabi/
│           ├── computer_science_2026.pdf
│           └── information_science_2026.pdf
```

