# Student Module – AI-Powered Student Management System
## Document 6: Comprehensive Database Architecture Verification & Test Plan

---

### 1. Executive Summary & Quality Assurance Strategy

This test plan provides an exhaustive, production-grade technical test suite for the **Student Module – AI-Powered Student Management System** (`studentmodule_db`). The primary objective is to validate that all structural constraints, multi-table invariants, concurrency controls, ACID transactional boundaries, financial ledgers, and institutional hierarchy rules operate without flaw under heavy concurrent workloads.

> [!IMPORTANT]
> **MySQL Server Version: UNVERIFIED**  
> Testing assumes target compatibility with **MySQL Community Server 8.0+ / 8.4 LTS / 9.x**. The developer must run `SELECT VERSION();` on the physical target server prior to test execution. Do not execute this query during the audit.

The test plan evaluates the finalized **42-table architecture**, focusing heavily on:
1. **Engine-Level Relational Integrity:** Enforced by InnoDB foreign keys (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`) and composite keys.
2. **Concurrency Serialization & Deadlock Prevention:** Enforced via `SELECT ... FOR UPDATE` row-level locks and `attendance_slot_reservations`.
3. **Double-Entry Financial Accounting Ledger:** Zero ledger drift across payments, partial payments, refunds, and reversals.
4. **Academic Progression & Identity Constraints:** Single current semester enrollment and conflict-free attendance.

---

#### 1.2 Test Verification Taxonomy & Execution Status
To uphold strict technical auditing standards, this test plan establishes a clear distinction across four testing categories:
1. **Architecture-Level Verification:** Theoretical proof of normalization (3NF), declarative foreign key cascading protections (`ON DELETE RESTRICT`), composite unique indexing, and ACID serializability under MySQL InnoDB storage engine rules.
2. **Documented Test Cases:** Fully specified operational scenarios defining exact preconditions, payloads, SQL execution sequences, expected status codes, and multi-table invariant checks.
3. **Simulated Results:** Modeled trace outcomes and state transition verifications documented across architecture specifications and sequence diagrams.
4. **Actual Execution Against MySQL:** **NONE executed during this architecture phase.** In strict compliance with Phase 1 constraints, no SQL DDL/DML statements have been run against a live MySQL server, and no production databases have been created. Live test execution is deferred to Phase 2.

---

### 2. Comprehensive 28-Scenario Verification Suite

```
========================================================================================
SCENARIO MATRIX OVERVIEW
========================================================================================
ID    MODULE                     TITLE                                       ENFORCEMENT LAYER
----------------------------------------------------------------------------------------
TC-01 Students & Hierarchy       Valid Student Registration                  Composite FK + Tx
TC-02 Students & Hierarchy       Invalid Course/Batch Registration           Composite FK / Service
TC-03 Faculty Workload           Cross-Department Faculty Allocation         DB Foreign Key + Service
TC-04 Attendance Subsystem       Duplicate Attendance Session Creation       MySQL Unique Constraint
TC-05 Attendance Subsystem       Concurrent ALL vs. Subgroup Creation        Slot Reservation + Row Lock
TC-06 Attendance Subsystem       Attendance Session UPDATE Collision         Tx + Slot Scope Check
TC-07 Financial Subsystem        Partial Fee Payment Transaction             ACID Tx + SELECT FOR UPDATE
TC-08 Financial Subsystem        Full Fee Payment Transaction                ACID Tx + Ledger Settlement
TC-09 Financial Subsystem        Duplicate Payment Idempotency               MySQL Unique Idempotency Key
TC-10 Financial Subsystem        Concurrent Double-Payment Race Condition    Pessimistic Row Locking
TC-11 Financial Subsystem        Partial Refund Processing                   ACID Tx + Audit Parent FK
TC-12 Financial Subsystem        Full Refund Processing                      ACID Tx + Dues Restoration
TC-13 Financial Subsystem        Chargeback / Payment Reversal               ACID Tx + State Lock
TC-14 Financial Subsystem        Duplicate / Excessive Refund Attempt        DB Check + Service Guard
TC-15 Financial Subsystem        System-Wide Ledger Balance Audit            Mathematical Aggregation
TC-16 Security & RBAC            Unauthorized Cross-Department Record Access Service RBAC + Scope Filter
TC-17 Relational Invariants      Cascading Historical Record Deletion        InnoDB ON DELETE RESTRICT
TC-18 Progression & Enrollment   Semester Promotion & Single Current Term    Partial Unique Key + Tx
TC-19 Financial Subsystem        Idempotency Request Fingerprint Mismatch    SHA-256 Hash + HTTP 409 Guard
TC-20 Financial Subsystem        Reversal Accounting for Prior Refunds       Unified Pool + HTTP 422 Guard
TC-21 Financial Subsystem        Reversal Attempt on Fully Refunded Payment  Unified Pool Zero Check
TC-22 Financial Subsystem        Concurrent Refund & Reversal Race Condition Pessimistic Row Lock Serialization
TC-23 Attendance Subsystem       Rescheduling with Canonical Ordering        Ascending Order + Safe Recovery
TC-24 Financial Subsystem        Reversal Followed by Refund Attempt         Unified Compensation Pool
TC-25 Financial Subsystem        Chargeback Accounting & Non-Duplication     Academic Due Restoration Only
TC-26 Attendance Subsystem       Opposite-Direction Rescheduling             Canonical Lexicographical Order
TC-27 Attendance Subsystem       Session Cancellation & Lock-First Cleanup   Lock-First Atomicity + Cleanup
TC-28 Concurrency Engine         Deadlock (1213) & Lock Timeout (1205)       Bounded Retries + Safe Recovery
========================================================================================
```

---

#### Scenario TC-01: Student Registration with Valid Academic Relationships
- **Module:** Institutional Hierarchy & Student Lifecycle
- **Objective:** Verify that a student can be registered when department, course, and batch strictly correspond to the institution's academic hierarchy.
- **Preconditions:**
  - Department: `id = 1` ("Computer Science & Engineering").
  - Course: `id = 1` ("B.Tech CSE", `department_id = 1`).
  - Batch: `id = 1` ("2026-2030", `course_id = 1`).
  - User record created with `role_id = 5` (Student).
- **Operation Performed:**
  - Execute `POST /api/v1/students` with payload:
    ```json
    {
      "user_id": 101,
      "department_id": 1,
      "course_id": 1,
      "batch_id": 1,
      "registration_number": "REG-2026-CSE-001",
      "admission_date": "2026-08-01",
      "admission_status": "PROVISIONAL"
    }
    ```
- **Expected Result:**
  - Transaction commits successfully.
  - Record inserted into `students` with `id = 1`.
  - HTTP 201 Created returned with student resource metadata.
- **Failure Conditions:**
  - Any foreign key failure or registration number collision returns HTTP 409/422.
- **Enforcement Layer:**
  - InnoDB Foreign Keys: `fk_students_department`, `fk_students_course`, `fk_students_batch`.
  - Unique Key: `uq_students_registration_no`.

---

#### Scenario TC-02: Student Registration with Invalid Course/Batch Relationships
- **Module:** Institutional Hierarchy & Student Lifecycle
- **Objective:** Prevent data corruption where a student is registered with a batch that belongs to a different degree course (e.g., Course = B.Tech CSE, Batch = Mechanical Engineering 2026).
- **Preconditions:**
  - Course A: `id = 1` ("B.Tech CSE", `department_id = 1`).
  - Course B: `id = 2` ("B.Tech ME", `department_id = 2`).
  - Batch: `id = 5` ("ME-2026-2030", `course_id = 2`).
- **Operation Performed:**
  - Execute `POST /api/v1/students` with mismatching parameters:
    ```json
    {
      "user_id": 102,
      "department_id": 1,
      "course_id": 1,
      "batch_id": 5,
      "registration_number": "REG-2026-CSE-002"
    }
    ```
- **Expected Result:**
  - Database operation is rejected immediately.
  - Transaction rolls back completely; zero rows inserted.
  - HTTP 422 Unprocessable Entity returned: `"Batch ME-2026-2030 does not belong to Course B.Tech CSE"`.
- **Failure Conditions:**
  - System allows mismatched batch/course assignment, leading to corrupted cohort structures.
- **Enforcement Layer:**
  - Composite Foreign Key: `FOREIGN KEY (batch_id, course_id) REFERENCES batches(id, course_id)`.
  - Application Service Layer Pre-validation Hook.

---

#### Scenario TC-03: Faculty Allocation to Invalid Subject
- **Module:** Academic Workload & Department Staffing
- **Objective:** Verify that faculty cannot be assigned to teach a subject unless the academic semester, subject, and section form a coherent institutional unit.
- **Preconditions:**
  - Faculty: `id = 10` (Dept of CSE).
  - Subject: `id = 45` ("Fluid Mechanics", offered only in Semester 3 of Mechanical Engineering).
  - Target Semester: `id = 1` (CSE Semester 1).
  - Section: `id = 1` (CSE Section A).
- **Operation Performed:**
  - Administrator attempts to create subject allocation:
    ```sql
    INSERT INTO faculty_subject_allocations (faculty_id, subject_id, semester_id, section_id, is_coordinator)
    VALUES (10, 45, 1, 1, FALSE);
    ```
- **Expected Result:**
  - Database rejects insert if composite foreign keys are active, or Service Layer validation catches that Subject 45 is mapped to Course 2 / Semester 3, not Semester 1.
  - HTTP 400 Bad Request: `"Curriculum mismatch: Subject 45 is not part of Semester 1 curriculum"`.
- **Failure Conditions:**
  - Workload allocation succeeds, causing wrong subjects to appear on student timetable and gradebooks.
- **Enforcement Layer:**
  - Application Service Validation + Database Foreign Keys on `subjects(id)` and `semesters(id)`.

---

#### Scenario TC-04: Duplicate Attendance Session Creation
- **Module:** Attendance Subsystem
- **Objective:** Verify that identical roll-call attendance sessions cannot be created twice for the exact same section, date, period, and subgroup.
- **Preconditions:**
  - Existing session: Section `1`, Semester `1`, Date `'2026-11-12'`, Slot `2`, Type `'SUBJECT_PERIOD'`, Subgroup `'ALL'`.
- **Operation Performed:**
  - Faculty attempts to log attendance again for the same period:
    ```sql
    INSERT INTO attendance_sessions (
      academic_year_id, semester_id, section_id, faculty_subject_allocation_id,
      subject_id, faculty_id, session_date, slot_number, session_type, sub_group, marked_by_user_id
    ) VALUES (1, 1, 1, 12, 5, 10, '2026-11-12', 2, 'SUBJECT_PERIOD', 'ALL', 10);
    ```
- **Expected Result:**
  - Database terminates insert with error:
    `ERROR 1062 (23000): Duplicate entry '1-1-2026-11-12-2-SUBJECT_PERIOD-ALL' for key 'uq_attendance_session_slot'`.
  - HTTP 409 Conflict returned to client: `"Attendance session already exists for this slot"`.
- **Failure Conditions:**
  - Two session rows exist, causing students to receive duplicate or contradictory attendance marks for the same hour.
- **Enforcement Layer:**
  - MySQL Unique Key: `uq_attendance_session_slot` on `(section_id, semester_id, session_date, slot_number, session_type, sub_group)`.

---

#### Scenario TC-05: Concurrent ALL vs. Subgroup Attendance Creation (Race Condition)
- **Module:** Attendance Subsystem & Engine Concurrency
- **Objective:** Validate that concurrent requests—one attempting to create an entire-class lecture (`ALL`) and another attempting to create a lab subgroup (`BATCH_1`) for the same section, date, and slot—are serialized safely without both succeeding.
- **Preconditions:**
  - Slot 3 on `'2026-11-12'` for Section 1 is currently unoccupied.
  - Thread 1: Professor X posts whole-section lecture (`ALL`).
  - Thread 2: Professor Y posts lab session (`BATCH_1`).
- **Operation Performed (Simultaneous Execution):**
  - **Thread 1:**
    ```sql
    START TRANSACTION;
    SELECT * FROM attendance_slot_reservations 
    WHERE section_id = 1 AND semester_id = 1 AND session_date = '2026-11-12' 
      AND slot_number = 3 AND session_type = 'SUBJECT_PERIOD' FOR UPDATE;
    INSERT INTO attendance_slot_reservations (section_id, semester_id, session_date, slot_number, session_type, reservation_scope, created_by_faculty_id)
    VALUES (1, 1, '2026-11-12', 3, 'SUBJECT_PERIOD', 'WHOLE_SECTION', 10);
    INSERT INTO attendance_sessions (...) VALUES (...);
    COMMIT;
    ```
  - **Thread 2 (Fired concurrently within 2ms):**
    ```sql
    START TRANSACTION;
    SELECT * FROM attendance_slot_reservations 
    WHERE section_id = 1 AND semester_id = 1 AND session_date = '2026-11-12' 
      AND slot_number = 3 AND session_type = 'SUBJECT_PERIOD' FOR UPDATE;
    -- Blocks waiting for Thread 1 lock...
    ```
- **Expected Result:**
  - One thread acquires the lock and successfully claims the slot.
  - The second thread unblocks, detects that a conflicting reservation has already been committed, rolls back its transaction, and returns HTTP 409 Conflict.
  - Under no interleaving do both `ALL` and `BATCH_1` commit.
- **Failure Conditions:**
  - Both sessions commit, creating scheduling schizophrenia for students in `BATCH_1`.
- **Enforcement Layer:**
  - `attendance_slot_reservations` Unique Key `uq_slot_res_unique` + InnoDB `SELECT ... FOR UPDATE` row lock.

---

#### Scenario TC-06: Attendance Session UPDATE Conflict
- **Module:** Attendance Subsystem
- **Objective:** Ensure that updating an existing session to a different slot or changing its scope from subgroup to whole-section verifies reservation availability before updating.
- **Preconditions:**
  - Slot 4 has a lab session for `BATCH_2`.
  - Faculty member edits an existing `BATCH_1` session in Slot 1, attempting to reschedule it to Slot 4 as `ALL`.
- **Operation Performed:**
  - Execute `PUT /api/v1/attendance/sessions/105` with `slot_number = 4`, `sub_group = 'ALL'`.
- **Expected Result:**
  - Service layer acquires row lock on Slot 4 reservation.
  - Discovers existing `SUBGROUP_PARTITIONED` reservation where `sub_group != 'ALL'`.
  - Rejects update with HTTP 409 Conflict: `"Cannot convert to whole-section session: Slot 4 already contains active subgroup sessions"`.
- **Failure Conditions:**
  - Existing `BATCH_2` session is overwritten or orphaned.
- **Enforcement Layer:**
  - Node.js Attendance Service Transaction + Slot Reservation Verification.

---

#### Scenario TC-07: Partial Fee Payment Transaction
- **Module:** Financial Subsystem
- **Objective:** Verify ledger math during partial tuition fee payment.
- **Preconditions:**
  - `student_fee_dues` record: `net_payable = 50000.00`, `paid_amount = 0.00`, `balance_amount = 50000.00`, `status = 'PENDING'`.
- **Operation Performed:**
  - Student pays `20000.00` via Net Banking:
    - Service executes Step 1-11 payment transaction:
      - Locks due record with `SELECT ... FOR UPDATE`.
      - Computes: `new_paid = 20000.00`, `new_balance = 30000.00`, `status = 'PARTIAL'`.
      - Updates `student_fee_dues`.
      - Inserts `fee_payments` record with `amount = 20000.00`, `transaction_type = 'PAYMENT'`, `status = 'SUCCESS'`.
- **Expected Result:**
  - `student_fee_dues.paid_amount` becomes `20000.00`.
  - `student_fee_dues.balance_amount` becomes `30000.00`.
  - `student_fee_dues.status` transitions to `'PARTIAL'`.
  - Receipt number generated and returned to client with HTTP 201.
- **Failure Conditions:**
  - Balance amount not updated, paid amount double-counted, or user variable leakage occurs.
- **Enforcement Layer:**
  - Node.js Service Layer Transaction + InnoDB Row-Level Locking.

---

#### Scenario TC-08: Full Fee Payment Transaction
- **Module:** Financial Subsystem
- **Objective:** Verify ledger settlement upon paying remaining balance.
- **Preconditions:**
  - `student_fee_dues` record: `net_payable = 50000.00`, `paid_amount = 20000.00`, `balance_amount = 30000.00`, `status = 'PARTIAL'`.
- **Operation Performed:**
  - Student pays exact balance: `30000.00`.
- **Expected Result:**
  - `new_paid = 50000.00`.
  - `new_balance = 0.00`.
  - `status` transitions to `'PAID'`.
  - Payment row inserted with status `'SUCCESS'`.
  - HTTP 200 OK returned.
- **Failure Conditions:**
  - Balance becomes negative, status remains `'PARTIAL'`.
- **Enforcement Layer:**
  - Node.js Service Layer Transaction + MySQL Check Constraint `chk_dues_balance`.

---

#### Scenario TC-09: Duplicate Payment Request (Idempotency Key Verification)
- **Module:** Financial Subsystem & Payment Gateway Integration
- **Objective:** Verify that network retries or accidental double-clicks by students do not double-bill their fee account.
- **Preconditions:**
  - Payment request initiates with idempotency key: `"pay_req_abc123_xyz"`.
  - First request finishes successfully and generates Receipt `REC-2026-0001`.
- **Operation Performed:**
  - Network timeout causes payment gateway to retry the identical payload with the same idempotency key: `"pay_req_abc123_xyz"`.
- **Expected Result:**
  - Service queries existing idempotency key in `fee_payments`.
  - Identifies that transaction already committed.
  - Returns original receipt `REC-2026-0001` immediately with HTTP 200 OK without re-executing dues update.
  - If a concurrent insert hits the database, MySQL raises `ERROR 1062: Duplicate entry 'pay_req_abc123_xyz' for key 'uq_payments_idempotency'`.
- **Failure Conditions:**
  - Student account is billed twice (`paid_amount` increments twice, balance drops inappropriately).
- **Enforcement Layer:**
  - MySQL Unique Key: `uq_payments_idempotency` on `fee_payments(idempotency_key)`.

---

#### Scenario TC-10: Concurrent Double-Payment Race Condition
- **Module:** Financial Subsystem & Concurrency Control
- **Objective:** Verify that two simultaneous payment transactions against the same student fee due are strictly serialized and cannot cause overpayment beyond `net_payable`.
- **Preconditions:**
  - `student_fee_dues`: `net_payable = 1000.00`, `paid_amount = 0.00`, `balance_amount = 1000.00`.
  - Two gateway webhooks hit the server simultaneously, each trying to post `$800.00`.
- **Operation Performed:**
  - **Thread 1:** Acquires `SELECT ... FOR UPDATE` on due row, sees balance `$1000`, applies `$800`, balance becomes `$200`. Commits.
  - **Thread 2:** Waits on row lock. Once unblocked, re-reads latest committed state: `paid_amount = 800`, `balance_amount = 200`.
  - Thread 2 attempts to apply `$800`.
- **Expected Result:**
  - Thread 2 evaluates `800 > balance_amount (200)`.
  - Rejects payment with HTTP 422: `"Payment amount exceeds outstanding balance of $200"`.
  - Dues record maintains perfect ledger balance: `paid = $800`, `balance = $200`.
- **Failure Conditions:**
  - Thread 2 reads stale balance `$1000`, sets `paid_amount = 1600`, `balance_amount = -600`.
- **Enforcement Layer:**
  - InnoDB Pessimistic Locking (`SELECT ... FOR UPDATE`) + MySQL Check Constraint `chk_dues_balance (balance_amount >= 0)`.

---

#### Scenario TC-11: Partial Refund Processing
- **Module:** Financial Subsystem
- **Objective:** Process an institutional partial fee refund against a previously settled payment using exact Decimal arithmetic and compensating ledger entries.
- **Preconditions:**
  - `fee_payments` row `id = 501`: `amount = 25000.00`, `status = 'SUCCESS'`, `transaction_type = 'PAYMENT'`.
  - `student_fee_dues`: `net_payable = 50000.00`, `paid_amount = 50000.00`, `balance_amount = 0.00`, `status = 'PAID'`.
- **Operation Performed:**
  - Finance Officer initiates partial refund of `5000.00` with idempotency key `"ref_req_001"`:
    - Locks due and payment row with `SELECT ... FOR UPDATE`.
    - Validates: `requested_refund (5000.00) <= remaining_refundable (25000.00)`.
    - Computes new balances via `Decimal`: `new_paid = 45000.00`, `new_balance = 5000.00`, `status = 'PARTIALLY_PAID'`.
    - Inserts compensating refund row in `fee_payments`: `amount = 5000.00`, `transaction_type = 'REFUND'`, `parent_payment_id = 501`, `status = 'SUCCESS'`, `idempotency_key = 'ref_req_001'`.
    - Updates `student_fee_dues`.
    - **Original payment row (id = 501) permanently retains `status = 'SUCCESS'`.**
- **Expected Result:**
  - `student_fee_dues` reopens with `paid_amount = 45000.00` and `balance_amount = 5000.00`.
  - Historical payment `501` remains intact and auditable.
  - Refund payment links to parent receipt via `parent_payment_id`.
  - Audit reconciliation: `+25000.00 - 5000.00 = +20000.00` net contribution.
- **Failure Conditions:**
  - Original payment status mutated, negative balance created, or float math errors.
- **Enforcement Layer:**
  - Self-Referencing Foreign Key `fk_fee_payments_parent` + `Decimal.js` Service Layer ACID Transaction.

---

#### Scenario TC-12: Full Refund Processing (Zero Drift Verification)
- **Module:** Financial Subsystem
- **Objective:** Process complete refund of tuition fees upon student admission cancellation, verifying that net paid evaluates to exactly zero without negative drift.
- **Preconditions:**
  - Original payment row `id = 100`: `amount = 10000.00`, `status = 'SUCCESS'`, `transaction_type = 'PAYMENT'`.
  - `student_fee_dues`: `net_payable = 10000.00`, `paid_amount = 10000.00`, `balance_amount = 0.00`, `status = 'PAID'`.
- **Operation Performed:**
  - Full refund of `10000.00` executed against Payment 100:
    - Locks due and payment row.
    - Validates: `requested_refund (10000.00) == remaining_refundable (10000.00)`.
    - Inserts compensating refund row: `amount = 10000.00`, `transaction_type = 'REFUND'`, `parent_payment_id = 100`, `status = 'SUCCESS'`.
    - Updates `student_fee_dues`: `paid_amount = 0.00`, `balance_amount = 10000.00`, `status = 'UNPAID'`.
    - **Original payment row (id = 100) permanently retains `status = 'SUCCESS'`.**
- **Expected Result:**
  - Refund record created with `amount = 10000.00`, `transaction_type = 'REFUND'`, `status = 'SUCCESS'`.
  - `student_fee_dues.paid_amount` becomes `0.00` (NOT negative).
  - `student_fee_dues.balance_amount` returns to `10000.00`.
  - `student_fee_dues.status` transitions to `'UNPAID'`.
  - Reconciliation query yields: `+10000.00 (Payment 100) - 10000.00 (Refund) = 0.00`. Invariant holds perfectly.
- **Failure Conditions:**
  - Parent payment status changed to `REFUNDED`, resulting in `0 - 10000 = -10000` ledger inversion.
- **Enforcement Layer:**
  - Immutable Double-Entry Ledger Logic + MySQL Check Constraint `CHECK (paid_amount >= 0.00)`.

---

#### Scenario TC-13: Payment Reversal (Bounced Cheque / Gateway Chargeback)
- **Module:** Financial Subsystem
- **Objective:** Reverse a previously credited payment due to dishonored check or bank chargeback without destroying financial records.
- **Preconditions:**
  - Payment `id = 701`: `amount = 15000.00`, `status = 'SUCCESS'`, `payment_mode = 'CHEQUE'`, `transaction_type = 'PAYMENT'`.
  - `student_fee_dues`: `net_payable = 50000.00`, `paid_amount = 15000.00`, `balance_amount = 35000.00`, `status = 'PARTIALLY_PAID'`.
- **Operation Performed:**
  - Bank notifies cheque bounce; Finance officer submits reversal request:
    - Verifies no prior reversal exists for Payment 701.
    - Inserts compensating reversal row: `amount = 15000.00`, `transaction_type = 'REVERSAL'`, `parent_payment_id = 701`, `status = 'SUCCESS'`.
    - Updates `student_fee_dues`: `paid_amount = 0.00`, `balance_amount = 50000.00`, `status = 'UNPAID'`.
    - Payment 701 retains `status = 'SUCCESS'` to preserve presentation history.
- **Expected Result:**
  - Outstanding balance correctly restored to `50000.00`.
  - Dishonored check presentation permanently documented in transaction history.
  - Second reversal attempt rejected ("Payment already reversed").
- **Failure Conditions:**
  - Original record dropped or modified to 0.00.
- **Enforcement Layer:**
  - Node.js Reversal Guard + Compensating Ledger Lineage.

---

#### Scenario TC-14: Duplicate / Excessive Refund Attempt & Refund Idempotency
- **Module:** Financial Subsystem
- **Objective:** Reject refund requests that exceed the original payment amount, and verify that duplicate refund requests with the same idempotency key return the original refund receipt without double-refunding.
- **Preconditions:**
  - Original payment: `amount = 10000.00`, `status = 'SUCCESS'`.
  - Previous partial refund: `amount = 7000.00`, `idempotency_key = 'ref_123'` already processed.
- **Operation Performed:**
  - **Case A (Excessive Refund):** User submits second refund request for `5000.00` against the same payment.
  - **Case B (Duplicate Request):** Client network timeout retries the first refund request with the same idempotency key `'ref_123'`.
- **Expected Result:**
  - **Case A:** Aborted with HTTP 422: `"Requested refund of ₹5000.00 exceeds remaining refundable payment balance of ₹3000.00"`.
  - **Case B:** Idempotency guard detects existing key `'ref_123'`, returning the original refund receipt immediately without deducting an additional ₹7000.00.
- **Failure Conditions:**
  - Institution funds leaked via excessive or replayed refund calls.
- **Enforcement Layer:**
  - MySQL Unique Key: `uq_payments_idempotency` + Service Layer Decimal Validation.

---

#### Scenario TC-15: System-Wide Fee Ledger Reconciliation
- **Module:** Financial Subsystem & Institutional Audit
- **Objective:** Verify mathematical reconciliation across all fee dues and payment rows.
- **Preconditions:**
  - Hundreds of payments, partial payments, refunds, and reversals recorded in database.
- **Operation Performed:**
  - Execute audit verification query:
    ```sql
    SELECT 
      d.id AS due_id,
      d.net_payable,
      d.paid_amount AS ledger_paid,
      d.balance_amount AS ledger_balance,
      COALESCE(SUM(CASE 
        WHEN p.status = 'SUCCESS' AND p.transaction_type = 'PAYMENT' THEN p.amount
        WHEN p.status = 'SUCCESS' AND p.transaction_type IN ('REFUND', 'REVERSAL') THEN -p.amount
        ELSE 0 
      END), 0) AS computed_paid
    FROM student_fee_dues d
    LEFT JOIN fee_payments p ON d.id = p.student_fee_due_id
    GROUP BY d.id
    HAVING ledger_paid <> computed_paid 
        OR ledger_balance <> (d.net_payable - ledger_paid);
    ```
- **Expected Result:**
  - Exactly **0 rows returned**.
  - All ledger accounts balance perfectly.
- **Failure Conditions:**
  - Any row returns indicating ledger discrepancy or mathematical drift.
- **Enforcement Layer:**
  - Mathematical Consistency of ACID Service Layer Transactions.

---

#### Scenario TC-16: Unauthorized Cross-Department Record Access
- **Module:** Security, Roles & Data Partitioning
- **Objective:** Verify that Faculty in Department A cannot view or edit student records, marks, or attendance in Department B.
- **Preconditions:**
  - Faculty User 10 belongs exclusively to Department 1 (CSE).
  - Student 55 belongs to Department 2 (ECE).
- **Operation Performed:**
  - Faculty User 10 submits `GET /api/v1/students/55/marks` or `POST /api/v1/attendance/sessions` for an ECE section.
- **Expected Result:**
  - Service RBAC middleware evaluates faculty department allocation.
  - Rejects request with HTTP 403 Forbidden: `"Access Denied: You do not possess academic jurisdiction over the requested department or course"`.
  - Audit log records unauthorized access attempt.
- **Failure Conditions:**
  - Data leaks across institutional departments.
- **Enforcement Layer:**
  - Express.js RBAC Authorization Middleware + SQL Tenant/Department Scoping.

---

#### Scenario TC-17: Cascading Historical Record Deletion Attempt
- **Module:** Relational Integrity & Historical Preservation
- **Objective:** Ensure that critical institutional entities (students, faculty, courses, semesters) cannot be dropped from the database while dependent historical records exist.
- **Preconditions:**
  - Student `id = 1` has attendance records, exam marks, and fee payment receipts.
- **Operation Performed:**
  - Administrator attempts raw SQL delete:
    ```sql
    DELETE FROM students WHERE id = 1;
    ```
- **Expected Result:**
  - InnoDB engine blocks deletion:
    `ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (attendance_records, CONSTRAINT fk_attendance_records_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE RESTRICT)`.
- **Failure Conditions:**
  - Student is deleted and historical attendance or academic marks are orphaned or deleted.
- **Enforcement Layer:**
  - InnoDB Foreign Key Referential Action: `ON DELETE RESTRICT` across all operational child tables.

---

#### Scenario TC-18: Semester Promotion and Single Current Enrollment
- **Module:** Student Lifecycle & Progression
- **Objective:** Validate that promoting a student to a new semester deactivates the previous semester's current flag and enforces that exactly one current enrollment exists per student.
- **Preconditions:**
  - Student `id = 1` has enrollment in Semester 1 with `is_current = TRUE`, `current_student_id = 1`.
- **Operation Performed:**
  - HOD approves semester promotion to Semester 2:
    - Service initiates transaction:
      - Updates old enrollment: `SET is_current = FALSE, current_student_id = NULL`.
      - Inserts new enrollment: `semester_id = 2`, `is_current = TRUE`, `current_student_id = 1`, `attempt_number = 1`.
      - Commits transaction.
- **Expected Result:**
  - Semester 1 enrollment retained with `is_current = FALSE`.
  - Semester 2 enrollment active with `is_current = TRUE`.
  - If a bug attempts to insert another row with `current_student_id = 1` without deactivating the prior one, MySQL raises `ERROR 1062: Duplicate entry '1' for key 'uq_single_current_enrollment'`.
- **Failure Conditions:**
  - Multiple active current semesters for a single student, creating split-brain attendance and grade reports.
- **Enforcement Layer:**
  - MySQL Unique Key: `uq_single_current_enrollment` on `student_semester_enrollments(current_student_id)` where `NULL` represents past enrollments.

---

#### Scenario TC-19: Idempotency Request Fingerprint Mismatch Handling
- **Module:** Financial Subsystem & API Gateway
- **Objective:** Ensure that reusing an existing `Idempotency-Key` with an altered request payload is detected and strictly rejected with HTTP 409 Conflict.
- **Preconditions:**
  - An existing payment record exists with `idempotency_key = 'idem-tx-999'` and `request_fingerprint = SHA256('COLLECT_PAYMENT:1:5000.00:UPI')`.
- **Operation Performed:**
  - Client issues `POST /api/v1/fees/dues/1/payments` with `Idempotency-Key: idem-tx-999` and an altered payload: `{ "amount": 15000.00, "payment_mode": "UPI" }`.
  - Service layer computes canonical fingerprint: `SHA256('COLLECT_PAYMENT:1:15000.00:UPI')`.
  - Service finds existing key `idem-tx-999`, compares stored fingerprint against incoming fingerprint.
- **Expected Result:**
  - Fingerprints do not match.
  - Transaction is immediately rejected with HTTP 409 Conflict: `"Idempotency key 'idem-tx-999' was previously used with a different request payload"`.
  - No database row locks acquired; no updates made to `student_fee_dues` or `fee_payments`.
- **Failure Conditions:**
  - System returns the cached receipt for ₹5,000 without error, or processes the new ₹15,000 payment.
- **Enforcement Layer:**
  - Service Layer Canonical SHA-256 Fingerprint Matching (`fee_payments.request_fingerprint`).

---

#### Scenario TC-20: Payment Reversal Strictly Accounting for Prior Partial Refunds
- **Module:** Financial Subsystem & Banking Integration
- **Objective:** Verify that a payment reversal strictly accounts for prior refunds under the Unified Available Reclaimable Pool Model and prevents negative paid amounts.
- **Preconditions:**
  - Student fee due `id = 10`: `net_payable = 10000.00`.
  - Payment $P_1$: ₹10,000.00 (`amount = 10000.00`, `transaction_type = 'PAYMENT'`, `status = 'SUCCESS'`).
  - Due state: `paid_amount = 10000.00`, `balance_amount = 0.00`, `status = 'PAID'`.
  - Partial refund $R_1$: ₹4,000.00 (`amount = 4000.00`, `transaction_type = 'REFUND'`, `status = 'SUCCESS'`, `parent_payment_id = P_1.id`).
  - Due state: `paid_amount = 6000.00`, `balance_amount = 4000.00`, `status = 'PARTIALLY_PAID'`.
  - Current Available Pool: $\text{AvailablePool}(P_1) = 10000.00 - 4000.00 - 0.00 = \mathbf{₹6,000.00}$.
- **Operation Performed:**
  - Step 1: Admin / Bank attempts reversal request of ₹10,000.00 against $P_1$:
    `POST /api/v1/fees/payments/{P_1.id}/reverse` with `{ "amount": 10000.00, "reason": "Chargeback" }`.
  - Step 2: System validates $10,000.00 \le \text{AvailablePool}(P_1) \ (₹6,000.00)$.
  - Step 3: Admin issues permitted reversal of ₹6,000.00.
- **Expected Result:**
  - Step 1 is rejected with HTTP 422 Unprocessable Entity: `"Reversal amount (10000.00) exceeds available reclaimable pool. Maximum permitted reversal: 6000.00"`.
  - Step 3 succeeds: Reversal row inserted for ₹6,000.00 (`SUCCESS`).
  - Final state: `paid_amount = 0.00`, `balance_amount = 10000.00`, `status = 'UNPAID'`.
  - Invariant Check: $10,000.00 - 4,000.00 - 6,000.00 = 0.00$. Zero negative paid drift.
- **Failure Conditions:**
  - Step 1 succeeds, resulting in `paid_amount = -₹4,000.00` or violating check constraint.
- **Enforcement Layer:**
  - Unified Available Reclaimable Pool Validation + `student_fee_dues.chk_dues_paid_non_negative`.

---

#### Scenario TC-21: Payment Reversal Attempt on Fully Refunded Payment
- **Module:** Financial Subsystem & Banking Integration
- **Objective:** Ensure that a payment that has been 100% refunded has an available pool of ₹0.00 and rejects any subsequent reversal attempts.
- **Preconditions:**
  - Payment $P_2$: ₹10,000.00 (`SUCCESS`).
  - Full refund $R_2$: ₹10,000.00 (`SUCCESS`, `parent_payment_id = P_2.id`).
  - Current $\text{AvailablePool}(P_2) = 10000.00 - 10000.00 = \mathbf{₹0.00}$.
- **Operation Performed:**
  - Bank webhook sends chargeback notice for ₹10,000.00 against $P_2$.
- **Expected Result:**
  - Reversal is rejected with HTTP 422 Unprocessable Entity: `"Payment has already been fully refunded. Available reclaimable pool is 0.00"`.
  - External chargeback flag is routed to administrative disgorgement queue for offline recovery.
  - Zero modification to `student_fee_dues` or `fee_payments`.
- **Failure Conditions:**
  - Reversal record created or dues balance mutated.
- **Enforcement Layer:**
  - Unified Available Reclaimable Pool Ceiling Guard.

---

#### Scenario TC-22: Concurrent Refund and Reversal Race Condition
- **Module:** Financial Subsystem & Concurrency
- **Objective:** Verify that concurrent refund and reversal requests targeting the same parent payment are strictly serialized by row-level locking on the parent payment and cannot overdraw the available pool.
- **Preconditions:**
  - Payment $P_3$: ₹10,000.00 (`SUCCESS`), `AvailablePool = ₹10,000.00`.
- **Operation Performed:**
  - Thread A: Issues refund request for ₹6,000.00.
  - Thread B: Issues reversal request for ₹6,000.00.
  - Both threads submit requests at the exact same millisecond.
- **Expected Result:**
  - Thread A acquires row lock `SELECT * FROM fee_payments WHERE id = P_3.id FOR UPDATE`.
  - Thread A reads `AvailablePool = 10,000.00`, executes refund for ₹6,000.00, updates dues to `paid_amount = 4,000.00`, and commits.
  - Thread B unblocks, locks the parent row, and recalculates `AvailablePool = 10,000.00 - 6,000.00 = 4,000.00`.
  - Thread B validates $6,000.00 \le 4,000.00 \implies \mathbf{FALSE}$.
  - Thread B is rejected with HTTP 422: `"Requested reversal amount 6000.00 exceeds remaining available pool 4000.00"`.
  - Exactly ₹6,000.00 is refunded; pool never dips below zero.
- **Failure Conditions:**
  - Both threads pass validation concurrently, resulting in ₹12,000.00 reclaimed on a ₹10,000.00 payment.
- **Enforcement Layer:**
  - InnoDB Pessimistic Row Lock (`SELECT ... FOR UPDATE` on parent payment) + Pool Validation.

---

#### Scenario TC-23: Attendance Session Rescheduling with Canonical Ordering & Safe Recovery
- **Module:** Attendance Subsystem & Timetable Coordination
- **Objective:** Validate that moving an attendance session between slots utilizes canonical lexicographical lock ordering and automatic bounded retries to safely recover from contention and purge orphaned slot reservations.
- **Preconditions:**
  - Session $S_1$ (Whole Section) is scheduled in Slot 2 (`slot_number = 2`, `session_date = '2026-11-20'`) under Reservation $R_{\text{old}}$.
  - Slot 5 (`slot_number = 5`, `session_date = '2026-11-20'`) is free.
  - Concurrent faculty operation is rescheduling another session from Slot 5 to Slot 2.
- **Operation Performed:**
  - Rescheduling service sorts slot keys canonically: `Key 1: Slot 2; Key 2: Slot 5`.
  - Both concurrent threads acquire row locks in identical ascending order: Slot 2 first, then Slot 5.
  - If a transient secondary-index deadlock (`ER_LOCK_DEADLOCK 1213`) occurs under high concurrency, the transaction rollback and bounded retry handler executes.
  - Session $S_1$ is updated: `attendance_slot_id = R_new.id` (Slot 5).
  - Cleanup check executed under held lock: `SELECT COUNT(*) FROM attendance_sessions WHERE attendance_slot_id = R_old.id`.
  - Count is 0: `DELETE FROM attendance_slot_reservations WHERE id = R_old.id`.
  - Transaction commits.
- **Expected Result:**
  - **Safe Recovery and Correct Final State:** The operation recovers cleanly from any transient contention or deadlock via bounded retry.
  - Session $S_1$ successfully moved to Slot 5.
  - Orphaned reservation $R_{\text{old}}$ is deleted from `attendance_slot_reservations`.
  - Slot 2 is immediately available for new whole-section bookings.
- **Database Integrity Checks:**
  - `SELECT attendance_slot_id FROM attendance_sessions WHERE id = S1.id` returns `R_new.id`.
  - `SELECT COUNT(*) FROM attendance_slot_reservations WHERE id = R_old.id` returns 0.
  - Zero orphaned reservations or dangling foreign keys.
- **Enforcement Layer:**
  - Canonical Lexicographical Lock Ordering + Bounded Retries (max 3) + Lock-First Cleanup.

---

#### Scenario TC-24: Financial Ledger: Reversal Followed by Refund Attempt (Pool Constraint)
- **Module:** Financial Subsystem & Unified Pool Validation
- **Objective:** Ensure that when a partial reversal is executed first, a subsequent refund request is strictly constrained by the remaining available pool ($P.\text{amount} - \text{Reversals} - \text{Refunds}$).
- **Preconditions:**
  - Student fee due `id = 20`: `net_payable = 15000.00`.
  - Payment $P_4$: ₹15,000.00 (`amount = 15000.00`, `transaction_type = 'PAYMENT'`, `status = 'SUCCESS'`).
  - Due state: `paid_amount = 15000.00`, `balance_amount = 0.00`, `status = 'PAID'`.
- **Operation Performed:**
  - Step 1: Dishonored cheque reversal of ₹10,000.00 is processed against $P_4$:
    `POST /api/v1/fees/payments/{P_4.id}/reverse` with `{ "amount": 10000.00, "reason": "Dishonored Cheque" }`.
    - Due updated: `paid_amount = 5000.00`, `balance_amount = 10000.00`, `status = 'PARTIALLY_PAID'`.
    - $\text{AvailablePool}(P_4) = 15000.00 - 10000.00 = \mathbf{₹5,000.00}$.
  - Step 2: Student requests refund of ₹7,000.00 against $P_4$:
    `POST /api/v1/fees/payments/{P_4.id}/refund` with `{ "amount": 7000.00 }`.
    - Validation: $7000.00 \le \text{AvailablePool} (5000.00) \implies \mathbf{FALSE}$.
  - Step 3: Student requests refund of ₹5,000.00 against $P_4$:
    `POST /api/v1/fees/payments/{P_4.id}/refund` with `{ "amount": 5000.00 }`.
    - Validation: $5000.00 \le 5000.00 \implies \mathbf{TRUE}$.
- **Expected Result:**
  - Step 2 is rejected with HTTP 422: `"Requested refund (7000.00) exceeds available compensation pool (5000.00)"`.
  - Step 3 succeeds: Refund row created for ₹5,000.00 (`SUCCESS`).
  - Due state after Step 3: `paid_amount = 0.00`, `balance_amount = 15000.00`, `status = 'UNPAID'`.
- **Database Integrity Checks:**
  - Reconciliation query: $+15000.00 (\text{Payment}) - 10000.00 (\text{Reversal}) - 5000.00 (\text{Refund}) = \mathbf{₹0.00}$.
  - Due `paid_amount == 0.00`, `balance_amount == 15000.00`. Invariant $paid \ge 0.00$ permanently preserved.
- **Enforcement Layer:**
  - Unified Available Reclaimable Pool Model + `student_fee_dues.chk_dues_paid_non_negative`.

---

#### Scenario TC-25: External Chargeback Accounting: Academic Due Restoration Without Duplicate Dues
- **Module:** Financial Subsystem & Gateway Chargeback Integration
- **Objective:** Verify that an external bank chargeback exceeding the available pool restores the original fee due to unpaid tuition without creating duplicate or phantom academic fee dues.
- **Preconditions:**
  - Fee due $D_1$: `net_payable = 10000.00`.
  - Payment $P_5$: ₹10,000.00 (`SUCCESS`).
  - Prior voluntary refund $R_1$: ₹4,000.00 (`SUCCESS`, `parent_payment_id = P_5.id`).
  - Due state: `paid_amount = 6000.00`, `balance_amount = 4000.00`, `status = 'PARTIALLY_PAID'`.
  - $\text{AvailablePool}(P_5) = 10000.00 - 4000.00 = \mathbf{₹6,000.00}$.
- **Operation Performed:**
  - Bank gateway sends chargeback clawback notice of ₹10,000.00 against $P_5$.
  - Chargeback handler evaluates available compensation pool: ₹6,000.00.
  - Reversal transaction of ₹6,000.00 is recorded against $P_5$.
  - Residual clawback of ₹4,000.00 is logged in `audit_logs` as an External Banking Settlement Deficit for bank representment.
  - System executes zero inserts into `student_fee_dues`.
- **Expected Result:**
  - Reversal of ₹6,000.00 committed.
  - Due $D_1$ updated: `paid_amount = 0.00`, `balance_amount = 10000.00`, `status = 'UNPAID'`.
  - Due $D_1$ accurately reflects the original ₹10,000.00 tuition liability that is now unpaid.
  - No auxiliary fee due is created. Total outstanding tuition balance for the student remains strictly ₹10,000.00.
- **Database Integrity Checks:**
  - `SELECT COUNT(*) FROM student_fee_dues WHERE student_id = :studentId` returns 1 (no duplicate dues).
  - `SELECT SUM(balance_amount) FROM student_fee_dues WHERE student_id = :studentId` returns 10,000.00.
- **Enforcement Layer:**
  - Non-Duplicative Chargeback Accounting Standard + Audit Trail Dispute Logging.

---

#### Scenario TC-26: Attendance: Opposite-Direction Rescheduling under High Concurrency
- **Module:** Attendance Subsystem & Timetable Coordination
- **Objective:** Verify that two faculty members concurrently rescheduling sessions in opposite directions (Slot 1 $\to$ Slot 2 vs. Slot 2 $\to$ Slot 1) are executed safely via canonical lock ordering and bounded retries.
- **Preconditions:**
  - Faculty A: Session $S_A$ in Slot 1 (Reservation $R_1$, `slot_number = 1`), rescheduling to Slot 2.
  - Faculty B: Session $S_B$ in Slot 2 (Reservation $R_2$, `slot_number = 2`), rescheduling to Slot 1.
- **Operation Performed:**
  - Both faculty submit rescheduling requests at the identical millisecond $T_0$.
  - Both threads sort slot keys canonically: Slot 1 is always locked before Slot 2.
  - If MySQL InnoDB raises `ER_LOCK_DEADLOCK (1213)` on one of the threads due to gap locking, the bounded retry handler catches it, applies jittered backoff, and retries.
- **Expected Result:**
  - **Safe Recovery and Correct Final State:** The losing thread rolls back cleanly, waits, and succeeds or returns conflict on its retry.
  - Zero deadlocks cause unhandled application crashes or data corruption.
  - Sessions $S_A$ and $S_B$ are placed in valid slot reservations.
- **Database Integrity Checks:**
  - Every session in `attendance_sessions` references an existing row in `attendance_slot_reservations`.
  - No orphaned reservations remain with `active_count === 0`.
- **Enforcement Layer:**
  - Canonical Lexicographical Lock Ordering + Bounded Retries (max 3) + InnoDB Row Locking.

---

#### Scenario TC-27: Attendance: Session Cancellation & Lock-First Reservation Cleanup
- **Module:** Attendance Subsystem & Lifecycle
- **Objective:** Ensure that cancelling an attendance session locks the parent reservation FIRST, deletes child records, and purges the reservation if count is 0, preventing race conditions with concurrent session creation.
- **Preconditions:**
  - Session $S_{10}$ is the only session referencing Reservation $R_{10}$ (`active_count = 1`).
- **Operation Performed:**
  - Thread A: Executes `cancelAttendanceSession(S_10.id)`.
  - Thread B: Concurrently attempts `createAttendanceSession` for a subgroup session in the same slot.
- **Expected Result:**
  - Thread A acquires row lock `SELECT ... FROM attendance_slot_reservations WHERE id = R_10.id FOR UPDATE`.
  - Thread B blocks when trying to lock or evaluate $R_{10}$.
  - Thread A deletes $S_{10}$ and attendance records, counts remaining (0), deletes $R_{10}$, and commits.
  - Thread B unblocks, discovers $R_{10}$ is deleted, and cleanly inserts a new slot reservation.
  - Reservation $R_{10}$ is never deleted while another transaction is actively inserting a session against it.
- **Database Integrity Checks:**
  - Foreign key integrity verified: zero dangling `attendance_slot_id` pointers.
  - Zero orphaned reservations in `attendance_slot_reservations`.
- **Enforcement Layer:**
  - Lock-First Atomicity Protocol (`SELECT ... FOR UPDATE` on parent before child deletion).

---

#### Scenario TC-28: Concurrency Engine: Deadlock (1213) and Lock Timeout (1205) Bounded Retry & Safe Recovery
- **Module:** Database Engine & Transaction Infrastructure
- **Objective:** Validate that when high concurrency induces MySQL error 1213 (Deadlock) or 1205 (Lock Wait Timeout), the application service layer rolls back completely and retries up to 3 times with jittered exponential backoff, achieving a correct final state.
- **Preconditions:**
  - 10 concurrent requests submitting overlapping attendance slot or fee payment operations.
- **Operation Performed:**
  - Simulated high contention where MySQL raises `ER_LOCK_DEADLOCK (errno 1213)` or `ER_LOCK_WAIT_TIMEOUT (errno 1205)` on Attempt 1.
  - Service catch block identifies errno 1213 / 1205, rolls back transaction, waits $T = 2^1 \times 50\text{ms} + \text{jitter}$, and executes Attempt 2.
- **Expected Result:**
  - Attempt 2 (or 3) commits successfully.
  - HTTP 200/201 returned to caller.
  - Zero partial writes or leaked open transactions.
- **Database Integrity Checks:**
  - All check constraints (`paid_amount >= 0`, `balance_amount >= 0`) verified.
  - All foreign keys and unique constraints 100% consistent.
- **Enforcement Layer:**
  - Service-Layer Bounded Retry Loop with Jittered Exponential Backoff.

---

### 3. Test Execution Framework & Automation Recommendations

To automate the 28 scenarios during Phase 2 development, the testing infrastructure must include:
1. **Jest + Supertest Suite:** High-concurrency integration tests targeting Express.js API endpoints.
2. **Stress / Concurrency Worker (Autocannon / k6):** Spawning 50 concurrent virtual users executing TC-05, TC-10, TC-22, and TC-26 to verify InnoDB lock serialization and retry recovery under heavy load.
3. **Database Assertion Scripts:** Automated verification of scenario TC-15 run as a pre-deployment migration validation hook.

