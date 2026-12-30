# DATABASE SCHEMA — DCN Department Management System

**Existing Migrations (`001`–`013`):** Preserved completely untouched.  
**New Additive Migration:** `database/migrations/014_dcn_department_system.sql`  
**Execution Status:** **NOT EXECUTED** (requires explicit approval before running SQL).

---

## Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    dcn_class_groups ||--o{ dcn_students : contains
    dcn_students ||--o| dcn_admissions : has_admission
    dcn_students ||--o{ dcn_student_documents : attaches
    dcn_students ||--o{ dcn_student_history : logs
    dcn_faculty ||--o{ dcn_tutor_assignments : mentored_by
    dcn_class_groups ||--o{ dcn_tutor_assignments : assigned_tutor
    dcn_class_groups ||--o{ dcn_class_committees : holds_meeting
    dcn_students ||--o{ dcn_ward_meetings : confidential_ward
    dcn_faculty ||--o{ dcn_labs : lab_in_charge
    dcn_labs ||--o{ dcn_lab_hardware : contains_hw
    dcn_labs ||--o{ dcn_lab_software : installs_sw
    dcn_timetable_versions ||--o{ dcn_timetable_slots : defines_slots
    dcn_students ||--o{ dcn_placements : placement_outcome
    dcn_students ||--o{ dcn_higher_studies : higher_study_outcome
    dcn_faculty ||--o{ dcn_events : coordinates
    dcn_faculty ||--o{ dcn_technical_items : authors_or_teaches
    dcn_faculty ||--o{ dcn_industrial_visits : iv_in_charge
    dcn_industrial_visits ||--o{ dcn_iv_participants : includes
    dcn_students ||--o{ dcn_iv_participants : attends
    dcn_projects ||--o{ dcn_project_members : has_members
    dcn_students ||--o{ dcn_project_members : participates
    dcn_projects ||--o{ dcn_project_submissions : tracks
```

---

## Migration Inventory (`014_dcn_department_system.sql`)

| Table | Primary Key / Unique | Key Foreign Keys | Purpose |
| --- | --- | --- | --- |
| `dcn_settings` | `setting_key` | — | Configurable policies (`is_confirmed_policy` flag) |
| `dcn_class_groups` | `id`, `code` UNIQUE | — | Years 1–3, expandable sections (`CHECK year IN (1,2,3)`) |
| `dcn_faculty` | `id`, `emp_code` UNIQUE | — | DCN faculty profiles (no lab hardware/timetable) |
| `dcn_non_teaching_staff` | `id`, `emp_code` UNIQUE | — | Support staff for Non-Teaching timetable |
| `dcn_tutor_assignments` | `id` | `faculty_id`, `class_group_id` | Internal tutor-to-class link & assignment history |
| `dcn_students` | `id`, `register_number` UNIQUE | `class_group_id` | Central single source of truth + soft-delete columns |
| `dcn_admissions` | `id`, `student_id` UNIQUE, `admission_number` UNIQUE | `student_id → dcn_students` | Regular & Lateral entry linked 1:1 to central student |
| `dcn_student_documents` | `id` | `student_id` | Uploaded & OCR-verified documents |
| `dcn_student_history` | `id` | `student_id` | Immutable student record & deletion trail |
| `dcn_class_committees` | `id` | `class_group_id`, `tutor_faculty_id` | Class-level meeting minutes |
| `dcn_ward_meetings` | `id` | `student_id`, `class_group_id`, `tutor_faculty_id` | Confidential student-level mentoring (separate table!) |
| `dcn_labs` | `id`, `slug` UNIQUE | `in_charge_faculty_id` | Wireless Network, Computer Networking, IoT |
| `dcn_lab_hardware` / `dcn_lab_software` | `id` | `lab_id` | Hardware specs & software versions |
| `dcn_timetable_versions` / `dcn_timetable_slots` | `id` | `version_id`, `class_group_id`, `faculty_id`, `lab_id` | Draft/Validated/Published/Archived + Free-Hour index |
| `dcn_placements` / `dcn_higher_studies` | `id` | `student_id` | Kept strictly separate; Admin write only |
| `dcn_events` | `id` | `coordinator_faculty_id` | Association activities (no I.V.) |
| `dcn_technical_items` | `id` | `faculty_id` | Technical courses, configurable `MOE`, journals, publications |
| `dcn_industrial_visits` / `dcn_iv_participants` | `id` / composite | `class_group_id`, `in_charge_faculty_id`, `student_id` | Dedicated Industrial Visits subsection |
| `dcn_projects` / `dcn_project_members` / `dcn_project_submissions` | `id` / composite | `class_group_id`, `guide_faculty_id`, `student_id` | Individual/Team projects & document tracking |
| `dcn_audit_logs` | `id` | — | Immutable departmental audit log |

## Rollback Considerations
Drop only `dcn_*` tables listed in the commented footer of `014_dcn_department_system.sql` — migrations `001`–`013` are never affected.
