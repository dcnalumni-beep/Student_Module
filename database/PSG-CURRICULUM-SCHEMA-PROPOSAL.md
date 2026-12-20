# PSG Polytechnic Curriculum — Database Schema Design Proposal (Phase 5)

> **Status:** PROPOSAL ONLY — **No existing migrations modified. No SQL executed.**  
> **Audited Existing Migrations:**
> - `database/migrations/002_create_institutional_tables.sql` (`departments`, `courses`, `academic_years`, `semesters`, `batches`, `sections`)
> - `database/migrations/004_create_student_tables.sql` (`students`, `student_semester_enrollments`)
> - `database/migrations/005_create_curriculum_tables.sql` (`subjects`, `faculty_subject_allocations`)

---

## 1. Gaps Identified in Existing Schema

| Existing Table | Current Constraint / Column | Issue for PSG Polytechnic Curriculum |
|---|---|---|
| `subjects` | `UNIQUE (code)` | Blocks storing the **same subject code** across multiple schemes (`2018` vs `2021` vs `2024`). |
| `subjects` | `type ENUM('THEORY','LABORATORY','ELECTIVE','PROJECT')` | Missing `THEORY_CUM_PRACTICAL`, `PRACTICUM`, `AUDIT`, `WORKSHOP`, `INDUSTRIAL_TRAINING`. |
| `subjects` | `credits DECIMAL(3,1) NOT NULL`, `max_internal_marks DEFAULT 40`, `max_external_marks DEFAULT 60` | Forces assumed defaults when official syllabus PDFs are not yet verified. |
| `subjects` | Missing `L-T-P` hours, `contact_hours`, `scheme_id`, `verification_status`, `source_document_id` | Cannot store scheme versioning, weekly hours, or audit provenance. |
| `batches` | Missing `academic_scheme_id` | Cannot link each admission cohort to its exact applicable regulation without assuming the newest scheme. |
| `courses` | Already supports `degree_level = 'DIPLOMA'` | Ready for `AIDED` / `SELF_SUPPORTING` / `SANDWICH` track columns (`funding_mode`, `delivery_mode`). |

---

## 2. Proposed Additive Entities (New Migration: `014_create_academic_curriculum_engine.sql` — awaiting approval)

1. **`academic_schemes`** — Stores `2018 Scheme`, `2021 Scheme`, `2024 Scheme`, regulation year, `status` (`HISTORICAL`, `TRANSITIONAL`, `CURRENT`, `DEPRECATED`), `effective_from_batch`, `effective_to_batch`.
2. **`curriculum_source_documents`** — Stores official URL / PDF name, `access_type`, `extraction_date`, `page_reference`, `verification_status` (`OFFICIAL_WEBSITE_VERIFIED`, `OFFICIAL_DOCUMENT_VERIFIED`, `PARTIALLY_VERIFIED`, `NOT_VERIFIED`, `REQUIRES_COLLEGE_CONFIRMATION`).
3. **`subject_categories`** — Lookup table supporting `THEORY`, `THEORY_CUM_PRACTICAL`, `PRACTICAL`, `PRACTICUM`, `AUDIT`, `ELECTIVE`, `PROJECT`, `INDUSTRIAL_TRAINING`.
4. **`curriculum_structures`** — Unique versioned mapping of **`(department_id, course_id, scheme_id, semester_number, program_track)`**, holding `approval_status`, `effective_academic_year`, `source_document_id`.
5. **`subject_credits`** — Scheme-specific credit & hour allocation (`subject_id`, `scheme_id`, `weekly_lecture_hrs NULL`, `weekly_tutorial_hrs NULL`, `weekly_practical_hrs NULL`, `total_contact_hrs NULL`, `credits DECIMAL(4,1) NULL`, `is_verified BOOLEAN DEFAULT FALSE`, `source_document_id`). Allowing `NULL` prevents inventing unpublished credits.
6. **`elective_groups` & `elective_group_items`** — Tracks elective slots (`Elective Theory - I`, `Elective Theory - II`), min/max selection counts (`NULL` when unverified), and required credits (`NULL` when unverified).
7. **`assessment_components`** — Scheme- and category-specific internal/external/practicum/audit mark splits (`NULL` when not published), minimum attendance %, and passing rules.
8. **`credit_calculation_rules`** — Configurable JSON/rule records per `scheme_id` (`include_audit_in_credits`, `include_elective_min`, `cgpa_formula_verified`, `cgpa_formula_expression NULL`, `approved_by`, `approved_at`).
9. **`curriculum_import_history`** — Immutable audit log recording CSV batch imports, verifier user ID, inserted/skipped/unverified row counts, checksums, and timestamp.
10. **Non-Breaking Alterations (Proposed):**
    - Add nullable `academic_scheme_id` FK to `batches` (and optionally `student_semester_enrollments`) so every student cohort keeps its **exact historical scheme**.
    - Keep existing `subjects` rows intact; add nullable `scheme_id`, `subject_code_verified`, `verification_status`, and replace global `UNIQUE(code)` with composite `UNIQUE(scheme_id, course_id, code)` once approved.

---

## 3. Relationship Summary

```
departments (1) ──< courses (N) [AIDED/SELF_SUPPORTING, REGULAR/SANDWICH]
academic_schemes (1) ──< curriculum_structures (N) >── courses (1)
academic_schemes (1) ──< batches (N) ──< students (N)
curriculum_structures (1) ──< curriculum_subjects (N) >── subjects (1)
subjects (1) ──< subject_credits (N) >── academic_schemes (1)
curriculum_structures (1) ──< elective_groups (N) ──< elective_group_items (N)
academic_schemes (1) ──< credit_calculation_rules (N)
curriculum_source_documents (1) ──< subjects / subject_credits / curriculum_structures / assessment_components
```

---

## 4. Approval Gate
No SQL migration file has been added to `database/migrations/` and no SQL has been executed. Once approved and once verified syllabus PDFs are supplied for `credits` / `L-T-P` / `assessment`, `014_create_academic_curriculum_engine.sql` and a staging importer script can be generated and executed cleanly.
