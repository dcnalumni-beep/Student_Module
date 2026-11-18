# Student Module – AI-Powered Student Management System
## Document 7: Database Architecture Change Log & Audit Traceability

---

### 1. Executive Summary & Audit Overview

- **Official System Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**).
- **Official Database Name:** `studentmodule_db`
- **Audit Date:** November 2026
- **Architecture Baseline Before Audit:** 41 Tables
- **Audited Production Architecture:** **42 Tables** (+1 Concurrency Coordination Table)
- **Standard Applied:** Third Normal Form (3NF), ACID Concurrency Isolation, MySQL Community Server 8.0+ / 8.4 LTS / 9.x compatibility (Server Version: UNVERIFIED until `SELECT VERSION();` executed), zero data-loss referential actions (`ON DELETE RESTRICT`).

This change log documents all architectural evaluations, technical revisions, corrected bugs, retained institutional decisions, and open governance questions arising from the independent technical audit of the **Student Module** database architecture.

---

### 2. Table Count Evolution Summary

```
+------------------------------------+---------------+---------------+-----------------------+
| Subsystem                          | Pre-Audit     | Post-Audit    | Delta & Justification |
|                                    | (Tables)      | (Tables)      |                       |
+------------------------------------+---------------+---------------+-----------------------+
| 1. Identity, Roles & Sessions      | 5             | 5             | 0 (No change)         |
| 2. Institutional Hierarchy         | 6             | 6             | 0 (Added Composite FK)|
| 3. Students, Progression & Parents | 4             | 4             | 0 (No change)         |
| 4. Faculty & Workload              | 2             | 2             | 0 (No change)         |
| 5. Subjects, Allocations & TT      | 4             | 4             | 0 (No change)         |
| 6. Attendance Subsystem            | 2             | 3             | +1 (Added Slot Res.)  |
| 7. Examinations & Marks            | 3             | 3             | 0 (No change)         |
| 8. Assignments & Submissions       | 2             | 2             | 0 (No change)         |
| 9. Fees & Financial Ledger         | 3             | 3             | 0 (Idempotency + Fingerprinting + Pool)|
| 10. Library & Documents            | 3             | 3             | 0 (No change)         |
| 11. Notifications & Audit Logs     | 3             | 3             | 0 (No change)         |
| 12. AI Subsystem                   | 4             | 4             | 0 (No change)         |
+------------------------------------+---------------+---------------+-----------------------+
| TOTAL SYSTEM ENTITIES              | 41            | 42            | +1 Net Entity         |
+------------------------------------+---------------+---------------+-----------------------+
```

---

### 3. Detailed Forensic Change Log

#### Change Item CHG-01: Attendance Concurrency Serialization (`attendance_slot_reservations`)
- **Subsystem:** Attendance Management (Subsystem 6)
- **Pre-Audit State:**
  - `attendance_sessions` had a unique constraint on `(section_id, semester_id, session_date, slot_number, session_type, sub_group)`.
  - Mutual exclusion between whole-class sessions (`ALL`) and subgroup sessions (`BATCH_1`, `BATCH_2`) relied on a non-locking `BEFORE INSERT` trigger query (`SELECT 1 FROM attendance_sessions WHERE ...`).
- **Defect Identified:**
  - **Critical Concurrency Flaw:** Under MySQL InnoDB default `REPEATABLE READ` or `READ COMMITTED` isolation, non-locking `SELECT` statements in triggers read from transaction snapshots and do not place gap locks or row locks on rows that do not yet exist.
  - When two faculty members concurrently mark attendance for Slot 3 (one as `ALL`, one as `BATCH_1`), both trigger queries return 0 rows. Both inserts succeed, violating business invariants.
- **Audited Resolution:**
  - Added Entity #22: `attendance_slot_reservations`.
  - Defined unique constraint on `(section_id, semester_id, session_date, slot_number, session_type)`.
  - Added `reservation_scope ENUM('WHOLE_SECTION', 'SUBGROUP_PARTITIONED')`.
  - All session creation queries first claim an engine-level slot reservation via `SELECT ... FOR UPDATE` or `INSERT`, forcing MySQL InnoDB to serialize concurrent requests at the database engine level.

---

#### Change Item CHG-02: Elimination of MySQL Inline User Variable Assignment in Fee Payments
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - Previous documentation recommended inline SQL updates:
    ```sql
    UPDATE student_fee_dues
    SET paid_amount = (@new_paid := paid_amount + ?),
        balance_amount = net_payable - @new_paid
    WHERE id = ?;
    ```
- **Defect Identified:**
  - **MySQL Undefined Order of Evaluation Bug:** The MySQL Reference Manual explicitly warns that the order of evaluation of user variable assignments in expressions is undefined and subject to change between releases and optimizer plans. In multi-statement transactions or replica synchronization, this syntax risks unpredictable balance calculations and severe financial discrepancies.
- **Audited Resolution:**
  - Fully replaced with an 11-step, service-layer ACID transaction protocol.
  - In Node.js:
    1. Lock due record: `SELECT paid_amount, net_payable FROM student_fee_dues WHERE id = ? FOR UPDATE;`
    2. Compute exact arithmetic: `new_paid = current_paid + payment_amount`, `new_balance = net_payable - new_paid`.
    3. Execute explicit update: `UPDATE student_fee_dues SET paid_amount = ?, balance_amount = ?, status = ? WHERE id = ? AND paid_amount = ?;`
    4. Verify `affectedRows === 1` before inserting payment receipt.

---

#### Change Item CHG-03: Payment Idempotency & Gateway Replay Safeguards
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - `fee_payments` tracked `receipt_number` but lacked an explicit gateway idempotency tracking key.
- **Defect Identified:**
  - Network timeouts between payment gateways (Razorpay, Stripe) and institutional webhooks could trigger automated retries, causing students to be double-debited for the same tuition payment.
- **Audited Resolution:**
  - Added `idempotency_key VARCHAR(128) NULL UNIQUE` to `fee_payments`.
  - Implemented gateway idempotency check in service layer before acquiring row locks, ensuring that replayed webhooks return the original receipt without touching balances.

---

#### Change Item CHG-04: Institutional Hierarchy Data Integrity (Composite Foreign Keys)
- **Subsystem:** Institutional Hierarchy & Students (Subsystems 2 & 3)
- **Pre-Audit State:**
  - `students` had independent single-column foreign keys to `departments(id)`, `courses(id)`, and `batches(id)`.
- **Defect Identified:**
  - Allowed disjoint institutional states: A student could have `department_id = 1` (CSE) and `course_id = 2` (B.Tech Mechanical Engineering) without triggering a database foreign key violation.
- **Audited Resolution:**
  - Implemented composite foreign key relationships:
    - In `courses`: added `UNIQUE (id, department_id)`.
    - In `batches`: added `UNIQUE (id, course_id)`.
    - In `students`: added `FOREIGN KEY (course_id, department_id) REFERENCES courses(id, department_id)` and `FOREIGN KEY (batch_id, course_id) REFERENCES batches(id, course_id)`.
  - Completely blocks data entry anomalies at the database engine level.

---

#### Change Item CHG-05: Refund & Reversal Safeguards
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - Reversals and refunds were acknowledged as transaction types, but lacked strict limits against the parent receipt.
- **Defect Identified:**
  - Potential over-refund exploit: Submitting multiple partial refunds against a single payment could exceed the original payment amount, causing institutional financial loss.
- **Audited Resolution:**
  - Enforced `parent_payment_id` foreign key referencing `fee_payments(id)`.
  - Transaction requires cumulative refund check:
    `SUM(existing_refunds) + requested_refund <= original_payment.amount`.
  - Check constraints ensure `paid_amount >= 0` and `balance_amount >= 0` on `student_fee_dues`.

---

#### Change Item CHG-06: Elimination of Status Mutation on Refunded Payments (The ₹10,000 Scenario)
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - In a full refund, previous service code updated the parent payment record: `UPDATE fee_payments SET status = 'REFUNDED' WHERE id = ?`.
- **Defect Identified:**
  - **Double-Entry Ledger Corruption:** When an audit query aggregates `SUM(PAYMENTS where status = 'SUCCESS') - SUM(REFUNDS where status = 'SUCCESS')`, mutating the parent payment away from `'SUCCESS'` causes its positive contribution to vanish. A ₹10,000 payment followed by a ₹10,000 full refund resulted in a calculated net paid of $-10,000.00$ instead of $0.00$. Historical daily collection reporting was also retroactively distorted.
- **Audited Resolution:**
  - **Immutable Payment Rule:** An original payment permanently retains `status = 'SUCCESS'`.
  - Refunds and reversals are modeled exclusively as independent compensating transactions (`transaction_type = 'REFUND'`, `status = 'SUCCESS'`, `parent_payment_id = original_payment_id`).
  - Mathematical reconciliation holds perfectly: $+10,000.00 - 10,000.00 = 0.00$.

---

#### Change Item CHG-07: Standardized Arbitrary-Precision Decimal Arithmetic (`decimal.js` Mandate)
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - Transaction service code used JavaScript IEEE 754 operations: `parseFloat(val)` and `.toFixed(2)`.
- **Defect Identified:**
  - Binary floating-point representation causes cumulative rounding drift (e.g., `0.1 + 0.2 === 0.30000000000000004`), resulting in spurious check constraint violations and fractional residual balances.
- **Audited Resolution:**
  - Mandated **`decimal.js`** with commercial rounding (`ROUND_HALF_UP`) and precision 20 across all financial calculation services.
  - Standardized monetary columns to `DECIMAL(12, 2)` across `fee_structures`, `student_fee_dues`, and `fee_payments`.
  - Configured database driver for string-based decimal representation (`decimalNumbers: false`).
  - Documented native Integer Minor-Unit (Paise / BigInt) alternative for zero-dependency architectures.

---

#### Change Item CHG-08: Complete Payment & Refund Idempotency Architecture
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - `idempotency_key` was defined only for fee payments, omitting refund operations.
- **Defect Identified:**
  - Network timeouts between the institutional portal and banking APIs could trigger duplicate refund disbursements.
- **Audited Resolution:**
  - Extended `idempotency_key VARCHAR(128) NULL UNIQUE` on `fee_payments` to cover **both** payment and refund operations.
  - Implemented pre-transaction idempotency verification that returns existing receipts on retry without touching ledger balances.
  - Handled race-condition duplicate index collisions (`ER_DUP_ENTRY`) via transaction rollback and winner-record retrieval.

---

#### Change Item CHG-09: Unverified MySQL Server Version Rectification
- **Subsystem:** Relational Database Engine Baseline
- **Pre-Audit State:**
  - Documentation repeatedly cited "MySQL Community Server 26.10.x".
- **Defect Identified:**
  - Conflated the client GUI / MySQL Workbench tool build (26.10.x) with the underlying MySQL database server release. There is no official MySQL Server 26.x.
- **Audited Resolution:**
  - Explicitly marked MySQL Server Version as **UNVERIFIED**.
  - Documented that the developer/DBA must execute `SELECT VERSION();` on the target database instance prior to Phase 2 DDL execution.
  - Verified architecture compatibility against modern standard MySQL Server releases: **8.0+, 8.4 LTS, and 9.x Community Server (InnoDB Engine)**.

---

#### Change Item CHG-10: Attendance Deadlock Prevention & Automatic Slot Reservation Cleanup
- **Subsystem:** Attendance Management (Subsystem 6)
- **Pre-Audit State:**
  - `attendance_slot_reservations` coordinated sessions but lacked deterministic lock ordering and lifecycle cleanup.
- **Defect Identified:**
  - Concurrent session updates moving across slots could induce deadlocks; deleting sessions left orphaned reservations that blocked subsequent timetable scheduling.
- **Audited Resolution:**
  - Enforced a **Strict Global Lock Acquisition Order**: locks are always acquired in ascending order of `(section_id, semester_id, session_date, slot_number, session_type)`.
  - Added automated slot cleanup: when all child sessions referencing an `attendance_slot_reservations` row are deleted or rescheduled, the reservation row is automatically purged.

---

#### Change Item CHG-11: Unified Available Reclaimable Pool for Refunds and Reversals & Non-Duplicative Chargebacks
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - Refunds and reversals were constrained by independent cumulative checks ($\sum \text{Refunds} \le \text{Payment}$ and $\sum \text{Reversals} \le \text{Payment}$).
  - Preliminary drafts proposed creating an auxiliary `student_fee_dues` row for excess bank chargeback clawbacks.
- **Defect Identified:**
  - **Double-Reclaim Vulnerability:** For a ₹10,000 payment with a prior ₹4,000 partial refund, a subsequent ₹10,000 reversal (e.g., student bank chargeback) would pass independent checks, reclaiming ₹14,000 total from the institution and driving `paid_amount` negative (-₹4,000.00).
  - **Liability Duplication Defect:** Creating an auxiliary fee due of ₹4,000.00 while restoring the original due to ₹10,000.00 resulted in ₹14,000.00 total tuition liability on the student ledger for a ₹10,000.00 course, double-counting the liability and fabricating invalid `fee_structure_id` references.
- **Audited Resolution:**
  - Codified the **Unified Available Reclaimable Pool Model**:
    $$\text{AvailablePool}(P) = P.\text{amount} - \sum \text{Refunds}(P) - \sum \text{Reversals}(P)$$
    $$\text{Validation: } \quad \text{Requested Amount} \le \text{AvailablePool}(P)$$
  - For the ₹10,000 / ₹4,000 scenario, $\text{AvailablePool} = ₹6,000.00$. A ₹10,000 reversal request is **strictly rejected with HTTP 422**. Max permitted reversal is ₹6,000.00.
  - Reversing ₹6,000.00 restores the original due $D_1$ to `paid_amount = 0.00` and `balance_amount = 10,000.00` (`status = 'UNPAID'`), capturing 100% of the tuition liability without duplication.
  - Any residual clawback (₹4,000.00) is an **External Banking Settlement Deficit** managed via card network representment and logged in `audit_logs`. **It is NEVER inserted as a phantom fee due.**

---

#### Change Item CHG-12: Canonical Idempotency Request Fingerprinting (`request_fingerprint`)
- **Subsystem:** Fees & Financial Ledger (Subsystem 9)
- **Pre-Audit State:**
  - `fee_payments.idempotency_key` tracked client UUID without validating payload parameters.
- **Defect Identified:**
  - **Payload Tampering / Hijack Risk:** Reusing an existing idempotency key with modified amounts or parameters returned cached receipts for a different amount, leading to state corruption between client and server. Furthermore, missing or NULL fingerprints risked bypassing validation.
- **Audited Resolution:**
  - Added `request_fingerprint CHAR(64) NULL` and index `idx_payments_fingerprint` to Table #32 `fee_payments`.
  - Service layer computes SHA-256 canonical hash over normalized parameters:
    $$\text{Fingerprint} = \text{SHA-256}\Big(\text{"operation\_type\|target\_id\|normalized\_amount\|currency\|mode\|reference"}\Big)$$
  - Pre-transaction and race condition handlers enforce identical comparison:
    - Never treat a NULL or missing fingerprint as a match (fail safely with HTTP 409).
    - If fingerprints match, return cached receipt (HTTP 200/201).
    - If fingerprints mismatch, **strictly reject with HTTP 409 Conflict**.

---

#### Change Item CHG-13: Formal Attendance Rescheduling Protocol & Lock-First Atomicity
- **Subsystem:** Attendance Management (Subsystem 6)
- **Pre-Audit State:**
  - Attendance session rescheduling was described conceptually without executing locks in canonical sorted order or coordinating cancellation with parent reservation locks.
- **Defect Identified:**
  - Risk of circular-wait deadlocks during multi-slot rescheduling.
  - Risk of race conditions during cancellation: deleting a reservation via COUNT-then-DELETE while another thread is creating a session in that reservation.
- **Audited Resolution:**
  - Enforced **Lexicographical Canonical Lock Ordering**: multi-slot transactions sort compound keys (`ORDER BY section_id, semester_id, session_date, slot_number, session_type ASC`) before lock acquisition.
  - Enforced **Lock-First Atomicity**: cancellation operations lock the parent `attendance_slot_reservations` row FIRST via `SELECT ... FOR UPDATE`, delete child sessions under that lock, count remaining, and delete the reservation row only if `active_count === 0`.
  - Replaced unprovable claims of "zero deadlocks under all isolation levels" with realistic concurrency engineering: **bounded transaction retries (max 3 attempts with exponential jittered backoff)** on MySQL errors `1213` and `1205`, guaranteeing atomic rollback and safe recoverability.

---

#### Change Item CHG-14: Comprehensive 28-Scenario Verification Suite & Taxonomy
- **Subsystem:** System Quality Assurance & Test Verification
- **Pre-Audit State:**
  - Test scenarios were fragmented across individual reviews without explicit distinction between architecture verification and live execution.
- **Defect Identified:**
  - Ambiguity regarding whether test cases were executed against live MySQL or modeled as specifications.
- **Audited Resolution:**
  - Established a formal 4-part testing taxonomy: (1) Architecture-Level Verification, (2) Documented Test Cases, (3) Simulated Results, and (4) Actual Execution Against MySQL (explicitly marked as 0 during Phase 1).
  - Expanded test plan to **28 comprehensive scenarios** covering partial/full payments, refunds, reversals, chargebacks, opposite-direction rescheduling, lock-first cleanup, and deadlock/timeout recovery.

---

### 4. Explicitly Retained Institutional Architecture Decisions

During the audit, every institutional policy was forensically challenged. The following decisions were validated as architecturally sound and preserved without alteration:

1. **Manual HOD Approval for Semester Promotion:**
   - *Rationale:* Automated promotion based strictly on passing marks fails to account for academic disciplinary holds, fee defaults, or attendance condonation. Preserving human-in-the-loop HOD sign-off maintains institutional authority.
2. **On-Demand Parent Portal User Accounts:**
   - *Rationale:* Thousands of parent profiles are demographic contact points only. Requiring upfront user credentials for all parents clutters the `users` and authentication index. Making portal user accounts optional (`user_id NULL`) avoids credential bloating.
3. **Staged Biometric / RFID Device Integration:**
   - *Rationale:* Direct hardware socket listeners inside an institutional database create high crash risks. Staging biometric devices via a future microservice queueing into `attendance_sessions` keeps the core transactional schema clean.
4. **Third Normal Form (3NF) Normalization Standard:**
   - *Rationale:* Prevents update anomalies across academic years, courses, and syllabus versions.
5. **Universal Soft Deletion (`deleted_at`) for Core Personas:**
   - *Rationale:* Institutional records must never be purged; historical compliance mandates keeping records forever.

---

### 5. Architectural Trade-offs & Open Points Requiring Institutional Board Approval

| # | Topic | Current Architecture Recommendation | Alternative Option | Decision Impact / Approval Required |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Table Count Expansion (41 vs 42 Tables)** | Expand to **42 tables** by adding `attendance_slot_reservations`. | Retain 41 tables and rely purely on Redis distributed locks in Node.js. | **Institutional Board Sign-Off:** Recommend 42 tables to ensure engine-level safety even during direct SQL maintenance or external script runs. |
| 2 | **Parent Portal Account Activation Policy** | On-demand creation (`user_id NULL` until guardian registers). | Force user account creation for every parent at student admission. | **Registrar Sign-Off:** Current on-demand model saves ~50% user table size; approval required to retain. |
| 3 | **Automatic Fee Late Fine Accrual** | Handled via scheduled nightly cron job generating fine dues. | Real-time virtual dynamic calculation on query. | **Finance Committee Sign-Off:** Cron job ensures immutable historical auditability of fine assessments. |
| 4 | **Exam Marks Revision Window** | Once marks are published (`status = 'PUBLISHED'`), modifications require HOD audit override. | Open modification window until semester completion. | **Academic Dean Sign-Off:** Recommended strict lock to uphold academic integrity. |

