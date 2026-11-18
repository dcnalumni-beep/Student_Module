# EduSphere: AI-Powered Student Management System
## Document 8: AI Subsystem Architecture, Security & RAG Pipeline

---

### 1. AI Architectural Principles & Non-Negotiable Guardrails

Artificial Intelligence in EduSphere is designed as an **Advisory Augmentation Layer**, not an autonomous administrative agent. The subsystem is governed by four non-negotiable architectural mandates:

1. **Zero Direct Database Querying (Air-Gapping):** The AI model is strictly prohibited from generating or executing SQL queries against the MySQL database. It possesses zero database connection strings, zero table schemas, and zero SQL execution tools.
2. **Deterministic Context Pre-Filtering:** All student data (attendance figures, continuous evaluation marks, timetable slots) provided to the AI must be queried deterministically by backend services under the student's authenticated, session-scoped credentials. The AI only receives sanitized, read-only JSON context.
3. **Data Anonymization & PII Stripping:** Personally Identifiable Information (PII) such as personal phone numbers, physical residential addresses, national identification numbers (e.g. Aadhaar), financial banking information, and parent names are stripped before context is passed to cloud-based LLM providers.
4. **Structured Output Verification:** All AI-generated advice, study schedules, and analytics risk scores must conform to strict JSON schemas validated via **Zod** prior to delivery to the frontend. Unstructured hallucinations are rejected automatically.

---

### 2. Multi-Provider AI Gateway & Adapter Pattern

To guarantee institutional sovereignty, cost control, and offline resilience, EduSphere implements a unified **AI Provider Interface**:

```
                  ┌────────────────────────────────────────┐
                  │       Backend AIAssistantService       │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │           AI Provider Gateway          │
                  │ (Context Injection, Rate Limit, Cache) │
                  └───────────────────┬────────────────────┘
                                      │
         ┌────────────────────────────┼────────────────────────────┐
         │                            │                            │
         ▼                            ▼                            ▼
┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
│  GeminiProvider  │        │  OpenAIProvider  │        │  OllamaProvider  │
│ (Primary Cloud)  │        │ (Cloud Fallback) │        │ (Local On-Prem)  │
│ - Gemini 2.0/1.5 │        │ - GPT-4o-mini    │        │ - Llama 3 /      │
│   Flash          │        │ - JSON Mode      │        │   Mistral 7B     │
└──────────────────┘        └──────────────────┘        └──────────────────┘
```

#### Provider Capabilities & Configuration
- **Primary Cloud Provider (Google Gemini API):** Selected for its massive context window (allowing entire semester syllabi and institutional handbooks to be ingested simultaneously), exceptional reasoning speed, low cost per token, and native structured JSON output enforcement.
- **Secondary Cloud Fallback (OpenAI API):** Standard alternative when Gemini endpoints experience regional latency or downtime.
- **On-Premise Offline Provider (Ollama):** Targets institutions with strict data residency mandates or air-gapped campus intranets. Connects over HTTP to an internal GPU/high-CPU server running quantized models (`llama3:8b` or `mistral:7b-instruct`).

---

### 3. Detailed AI Subsystems

#### 3.1 Subsystem 1: AI Student Assistant (Context-Aware Q&A)

- **Purpose:** Provide students with immediate, accurate answers regarding syllabus topics, examination dates, assignment requirements, and academic regulations without burdening faculty.
- **Context Injection Pipeline:**
  1. Student sends query: *"What are the topics for my upcoming Web Tech internal exam, and how many classes can I miss without falling below 75%?"*
  2. Backend identifies student (`studentId: 1042`) from the session.
  3. Backend queries MySQL: Enrolled subjects, current attendance percentages, and upcoming exam dates.
  4. Backend runs local RAG vector search across syllabus chunks for "Web Technologies".
  5. Backend synthesizes an isolated prompt envelope:
     ```json
     {
       "systemPrompt": "You are the EduSphere Academic Assistant. Answer using ONLY the provided verified context. Never invent policies.",
       "studentStatus": {
         "subject": "Web Technologies",
         "currentAttendancePercent": 78.4,
         "totalConductedClasses": 37,
         "totalAttendedClasses": 29,
         "upcomingExam": { "name": "Internal 2", "date": "2026-11-24" }
       },
       "syllabusExcerpt": "Unit 3: Express.js routing, middleware, session management, REST API design.",
       "userQuery": "What are the topics for my upcoming Web Tech internal exam, and how many classes can I miss without falling below 75%?"
     }
     ```
  6. LLM computes exact, deterministic answer: *"Unit 3 covers Express routing, middleware, sessions, and REST APIs. At 29/37 (78.4%), missing 1 class drops you to 29/38 (76.3%); missing 2 classes drops you to 29/39 (74.3%), which violates the 75% minimum threshold. You can miss at most 1 class."*

#### 3.2 Subsystem 2: AI Academic Analytics & Early Warning System

- **Purpose:** Analyze academic performance trajectories across continuous assessments, highlight at-risk students, and generate explainable intervention suggestions for faculty mentors and HODs.
- **Hybrid Heuristic + LLM Architecture:**
  - *Layer 1 (Deterministic Rule Engine):* A deterministic algorithm computes composite risk scores:
    $$\text{Risk Score} = (w_1 \times \text{Attendance Deficit}) + (w_2 \times \text{Internal Marks Deficit}) + (w_3 \times \text{Assignment Delay Rate})$$
    Students with Risk Score $\ge$ threshold are categorized as `MODERATE`, `HIGH`, or `CRITICAL`.
  - *Layer 2 (LLM Explainability Engine):* For flagged students, the AI analyzes historical subject performance, identifies root cause bottlenecks (e.g., *"Student scores 85% in theory subjects but struggles in practical C++ algorithms with 3 missed lab sessions"*), and generates personalized intervention notes for the faculty mentor.

#### 3.3 Subsystem 3: AI Personalised Study Planner

- **Purpose:** Generate realistic, day-by-day revision timetables for students leading up to semester or internal examinations.
- **Inputs Supplied to Planner Service:**
  - Enrolled subjects and their respective credit weights (higher credits = more study hours).
  - Examination timetable (exact schedule dates).
  - Student's self-declared daily study budget (e.g., 3 hours/day on weekdays, 6 hours/day on weekends).
  - Student's internal test performance per subject (weaker subjects receive allocated priority).
- **Output Schema (Enforced via Zod):**
  ```json
  {
    "studyPlanTitle": "CAT-2 Revision Schedule",
    "dailySchedules": [
      {
        "date": "2026-11-15",
        "dayOfWeek": "Sunday",
        "totalStudyHours": 5.0,
        "sessions": [
          {
            "subjectCode": "CS401",
            "subjectName": "Database Management Systems",
            "timeBlock": "09:00 - 11:30",
            "topicFocus": "Unit 2: Normalization & BCNF Decomposition",
            "reason": "Prior internal score was 18/40; high credit weight."
          },
          {
            "subjectCode": "CS403",
            "subjectName": "Operating Systems",
            "timeBlock": "16:00 - 18:30",
            "topicFocus": "Unit 3: Virtual Memory & Page Replacement Algorithms"
          }
        ]
      }
    ]
  }
  ```

---

### 4. Institutional RAG (Retrieval-Augmented Generation) Architecture

```
[ Institutional Documents ]
- Academic Regulations PDF
- Departmental Syllabi
- Examination Bylaws
       │
       ▼
[ Text Extraction & Chunking ] ──► Chunk size: 500 tokens | Overlap: 50 tokens
       │
       ▼
[ Embedding Generation ] ────────► Model: text-embedding-004 / all-MiniLM-L6-v2
       │
       ▼
[ Local Vector Store ] ──────────► Embedded Vector Store / SQLite-vss / MySQL vector
       │
       ▼
[ Hybrid Semantic Retrieval ] ───► Vector cosine similarity + BM25 keyword matching
       │
       ▼
[ Authorized Prompt Assembly ] ──► Injected into Assistant prompt as verified context
```

#### RAG Knowledge Ingestion Specifications
- **Ingestion Sources:** Official institutional PDFs (e.g., Academic Calendar, Grading Policy, Code of Conduct, Department Syllabus).
- **Metadata Tagging:** Every chunk is tagged with `{ departmentId, courseId, semesterNumber, subjectCode, documentType }`.
- **Query Scoping:** When a 4th-semester Mechanical Engineering student asks a question, the vector retriever filters out Computer Science syllabi automatically, guaranteeing zero cross-department curriculum hallucination.

---

### 5. Cold Start Strategy: Zero Real Data Operational Readiness

Because no real student data is available during initial deployment, the AI subsystem is architected with a **Deterministic Fallback & Synthetic Baseline Strategy**:

1. **Synthetic Academic Data Fixtures (Dev/Test Only):**
   - A deterministic generator script (`tools/generate-synthetic-fixtures.js`) creates mathematically consistent mock profiles (e.g., 20 mock students with varied attendance between 60% and 95%, realistic mark distributions, and standard syllabi).
   - This allows thorough end-to-end testing of prompt formatting, risk calculations, and study planner schemas without requiring real institutional records.
2. **Graceful Degraded Mode (Production Day 1):**
   - If a student has zero historical attendance or marks (e.g., at the start of Semester 1), the AI Study Planner uses equal weight distributions based solely on subject credit hours.
   - The AI Academic Analytics engine remains in `INSUFFICIENT_DATA` mode until at least 15 days of attendance or 1 internal assessment is recorded, preventing false alarm flags.

