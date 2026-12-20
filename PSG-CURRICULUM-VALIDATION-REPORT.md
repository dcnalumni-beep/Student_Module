# PSG Polytechnic Curriculum — Validation Report

> **Date:** 2026-12-20  
> **Scope:** Staging CSV datasets (`database/curriculum_staging/*.csv`), JS staging dataset (`psgOfficialData.js`), and Credit Calculation Engine (`creditEngine.js`).

---

## 1. Automated Integrity Checks Executed

| Check | Result |
|---|---|
| Duplicate subject IDs (`psgOfficialData.js`) | `0` duplicates (`dupSubs: 0`) |
| Invalid `schemeId` or `sourceId` references | `0` broken references (`badRef: 0`) |
| Fabricated/assumed credit values marked verified | `0` fabricated credits (`fabCred: 0`) |
| UTF-8 CSV staging files present | **8 / 8** generated & verified |

### CSV Staging Row Counts
| File | Data Rows | Verification Summary |
|---|---|---|
| `psg_departments.csv` | 22 | 4 Aided + 13 Self-Supporting Diploma tracks + 5 Basic Science/Support depts |
| `psg_schemes.csv` | 3 | `SCH-2018` (Historical), `SCH-2021` (Transitional), `SCH-2024` (Current) |
| `psg_subjects.csv` | 108 | `DME` 2024 (60 rows), `DIT` 2024 (23 rows), `DCN` 2024 (12 rows), `DCE` 2021 (13 rows) |
| `psg_curriculum.csv` | 16 | Department + Scheme + Semester mapping records |
| `psg_subject_credits.csv` | 3 | Explicitly marked `NOT PUBLISHED` / `NOT VERIFIED` across all 3 schemes |
| `psg_electives.csv` | 3 | `DME` Sem 5 & 6 elective slots; `DIT` Sem 6 elective pool |
| `psg_assessment_structure.csv` | 4 | Theory, Practical, Practicum (ILE), Audit (`REQUIRES COLLEGE CONFIRMATION`) |
| `psg_curriculum_sources.csv` | 8 | Public web search sources + restricted intranet & CoE contact entries |

---

## 2. Credit Calculation Engine Test Results

1. **Real Extracted `DME` (`SCH-2024`, 60 subjects):**
   - `verifiedSubjectsCount`: `0`
   - `unverifiedSubjectsCount`: `54`
   - `auditSubjectsCount`: `6` (excluded by default)
   - `verifiedProgramTotal`: `null` (no fabricated credits)
   - `cgpaFormulaStatus`: `AWAITING_OFFICIAL_RULE`
2. **Controlled Synthetic Unit Test (4 verified/unverified/audit subjects):**
   - Input: `T1` (`THEORY`, 4 Cr, verified), `A1` (`AUDIT`, 2 Cr, verified), `P1` (`PRACTICAL`, 2 Cr, verified), `U1` (`THEORY`, null Cr, unverified)
   - Output: `verified: 2`, `unverified: 1`, `auditExcluded: 1`, `sem1: 4`, `sem2: 2`, `programTotal: 6` (**PASS**).

---

## 3. Open Discrepancies & Items Requiring College Confirmation

1. Official syllabus PDFs for **all 17 diploma tracks** across `2018`, `2021`, and `2024` schemes reside on `intranet.psgpolytech` / `ecampus.psgpolytech.ac.in` (not accessed).
2. Official **subject codes**, **weekly L-T-P hours**, **credits**, **internal/external mark splits**, **elective selection rules**, and **SGPA/CGPA formulae** are `NOT PUBLISHED` on open web pages and must be requested from `coe@psgpolytech.ac.in` or uploaded by the college.
3. Exact standalone department abbreviations to confirm: `DME-Foundry` (`DMF`), `CAD`, `DAM` (AI & ML), `DCB` (Cloud Computing & Big Data), and `DAT` (*Apparel Technology* vs. *Apparel Marketing & Merchandising*).
4. Existing app demonstration modules (`Students`, `Faculty`, `Reports`, `Demo Course Catalog`) still reference generic `B.E.`/`B.Tech` programmes until official PSG Diploma syllabus PDFs and student batches are approved for database migration.
