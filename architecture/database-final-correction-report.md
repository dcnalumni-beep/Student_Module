# Student Module – AI-Powered Student Management System
## Document 8: Final Financial Integrity & Architecture Correction Report

---

### 1. Executive Summary & Context

- **Official Project Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**).
- **Official Database Name:** `studentmodule_db`
- **Architecture Baseline:** Exactly **42 tables** (41 domain tables + 1 concurrency-safe `attendance_slot_reservations` table).
- **Audit Phase:** Final Targeted Architectural & Financial Integrity Correction.
- **Auditor Role:** Senior MySQL Database Architect & Financial Systems Engineer.

Following the independent technical audit, this report documents the forensic resolution of the remaining critical findings in the **Student Module** database architecture. It focuses on:
1. **Eliminating the financial ledger status-mutation defect** that inverted net balances in full refund scenarios.
2. **Replacing native JavaScript IEEE 754 floating-point operations** with arbitrary-precision decimal arithmetic.
3. **Enforcing idempotency protection across both payment and refund operations**.
4. **Codifying the attendance slot reservation locking sequence, deadlock prevention, and cleanup rules**.
5. **Rectifying the unverified MySQL Server version** and establishing developer verification instructions.
6. **Synchronizing the five authoritative project documents** and marking legacy documents as `SUPERSEDED`.

---

### 2. Authoritative Document Hierarchy & Table Count Verification

To eliminate confusion between historical drafts and verified specifications, the following document baseline is officially established:

```
========================================================================================
AUTHORITATIVE DOCUMENT SUITE (STUDENT MODULE ARCHITECTURE)
========================================================================================
1. database-architecture-final.md  -> Master 42-Table Relational Schema & ACID Service Protocols
2. database-er-diagram-final.md    -> Definitive 42-Entity Visual Mermaid ERD & Integrity Matrix
3. database-final-audit-report.md  -> Independent Engineering Audit & Vulnerability Forensic Proofs
4. database-test-plan.md           -> 28-Scenario Concurrency, Progression, & Ledger Test Suite
5. database-change-log.md          -> Chronological Evolution Log (CHG-01 through CHG-14)
6. database-final-correction-report.md -> This Document (Financial Integrity & Verification Report)
7. PHASE-1-FINAL-CLOSURE-REPORT.md      -> Definitive Phase 1 Final Approval Report
========================================================================================
SUPERSEDED DOCUMENTS (CLEARLY MARKED — DO NOT USE FOR IMPLEMENTATION):
- database-architecture.md         -> Pre-audit 41-table draft (superseded)
- database-er-diagram.md           -> Pre-audit diagram (superseded)
- database-review-report.md        -> Preliminary review report (superseded)
========================================================================================
```

#### Verification of 42 Relational Entities Across Modules:
Every authoritative document reflects the identical table inventory:
1. **Identity & Security (5):** `roles`, `permissions`, `role_permissions`, `users`, `user_sessions`.
2. **Institutional Hierarchy (6):** `departments`, `courses`, `academic_years`, `semesters`, `batches`, `sections`.
3. **Students & Progression (4):** `students`, `student_semester_enrollments`, `parents`, `student_parent_relations`.
4. **Faculty & Workload (2):** `faculty`, `faculty_department_allocations`.
5. **Curriculum & Timetable (4):** `subjects`, `faculty_subject_allocations`, `timetables`, `timetable_slots`.
6. **Attendance Management (3):** `attendance_slot_reservations`, `attendance_sessions`, `attendance_records`.
7. **Examinations & Grading (3):** `examinations`, `examination_schedules`, `marks`.
8. **Assignments & Submissions (2):** `assignments`, `submissions`.
9. **Fees & Financial Ledger (3):** `fee_structures`, `student_fee_dues`, `fee_payments`.
10. **Library & Documents (3):** `library_books`, `library_transactions`, `student_documents`.
11. **Notifications & Auditing (3):** `notifications`, `notification_recipients`, `audit_logs`.
12. **AI Academic Insights (4):** `ai_chat_sessions`, `ai_chat_messages`, `ai_study_plans`, `ai_performance_insights`.
**Total Entity Count:** Exactly **42 tables**.

---

### 3. Critical Financial Ledger Correction: Immutable Double-Entry Model

#### 3.1 Investigation of the ₹10,000 Full Refund Defect

The audit investigated the following scenario:
- Student has an outstanding fee due of ₹10,000.00.
- Student pays ₹10,000.00 (`amount = 10000.00`, `transaction_type = 'PAYMENT'`, `status = 'SUCCESS'`).
- Due status transitions to `PAID`, `paid_amount = 10000.00`, `balance_amount = 0.00`.
- Institution subsequently processes a full refund of ₹10,000.00 upon admission withdrawal.
- Prior application logic executed:
  1. `UPDATE fee_payments SET status = 'REFUNDED' WHERE id = :paymentId;` (mutating original payment status).
  2. `INSERT INTO fee_payments (amount, transaction_type, status) VALUES (10000.00, 'REFUND', 'SUCCESS');`
  3. `UPDATE student_fee_dues SET paid_amount = 0.00, balance_amount = 10000.00 WHERE id = :dueId;`

#### The Architectural Defect (Ledger Inversion & Lost History):
When a financial auditor or system query evaluates net collections using standard double-entry accounting:
```sql
SELECT 
  d.id,
  d.net_payable,
  d.paid_amount AS stored_paid,
  COALESCE(SUM(CASE 
    WHEN p.status = 'SUCCESS' AND p.transaction_type = 'PAYMENT' THEN p.amount
    WHEN p.status = 'SUCCESS' AND p.transaction_type IN ('REFUND', 'REVERSAL') THEN -p.amount
    ELSE 0 
  END), 0) AS calculated_paid
FROM student_fee_dues d
LEFT JOIN fee_payments p ON d.id = p.student_fee_due_id
WHERE d.id = :dueId
GROUP BY d.id;
```
1. **Original Payment Record:** `status` was changed to `'REFUNDED'`. Because `status != 'SUCCESS'`, its contribution is evaluated as **₹0.00**.
2. **Refund Record:** `status` is `'SUCCESS'`, `transaction_type = 'REFUND'`. Its contribution is evaluated as **-₹10,000.00**.
3. **Calculated Paid Amount:**
   $$\text{Calculated Paid} = 0.00 - 10,000.00 = \mathbf{-₹10,000.00}$$
4. **Severe Discrepancy:**
   - Stored `paid_amount` is `0.00`, but calculated net paid is `-10,000.00`!
   - The ledger computes a **negative paid amount**.
   - If an institutional accountant runs daily collection reports for the date of the original payment, the ₹10,000 collection has vanished because its status was changed to `REFUNDED`.

#### 3.2 The Immutable Compensating Ledger & Unified Reclaimable Pool Standard
In accordance with international accounting standards (GAAP / IAS 8):
> **Principle:** A completed, settled financial transaction must NEVER have its execution lifecycle status retroactively modified. Completed transactions are immutable historical events.
> **Compensating Transactions:** Adjustments, refunds, and reversals are represented independently by new, compensating records referencing the original transaction via `parent_payment_id`.
> **Unified Reclaimable Pool:** Refunds and reversals draw against the exact same pool of settled cash. Independent ceilings are strictly prohibited.

##### Rules Codified:
1. When a refund or reversal occurs, the original payment **permanently retains `status = 'SUCCESS'`**.
2. The refund or reversal is inserted as an independent row with:
   - `transaction_type = 'REFUND'` or `'REVERSAL'`
   - `status = 'SUCCESS'`
   - `amount = requested_amount`
   - `parent_payment_id = original_payment_id`
3. A payment's **Unified Available Reclaimable Pool** is dynamically calculated under pessimistic row lock:
   $$\text{AvailablePool}(P) = P.\text{amount} - \sum_{\substack{c \in \text{children} \\ c.\text{status} = \text{'SUCCESS'} \\ c.\text{type} = \text{'REFUND'}}} c.\text{amount} - \sum_{\substack{c \in \text{children} \\ c.\text{status} = \text{'SUCCESS'} \\ c.\text{type} = \text{'REVERSAL'}}} c.\text{amount}$$
4. Every refund and reversal operation must satisfy the strict validation condition:
   $$\text{Requested Amount} \le \text{AvailablePool}(P)$$
   If this check fails, the transaction is immediately rejected with HTTP 422 Unprocessable Entity. Under no circumstance can cumulative refunds and reversals exceed the original payment amount.
5. Reversal transactions (`transaction_type = 'REVERSAL'`) are permitted at most once per parent payment, subject to $\text{AvailablePool}(P) > 0.00$.

#### 3.3 Universal Financial Ledger Reconciliation Formula

For any fee liability $d$, its stored values must reconcile perfectly with historical transaction records:

$$\text{Computed Paid Amount} = \sum_{\substack{p \in \text{fee\_payments} \\ p.\text{student\_fee\_due\_id} = d.\text{id}}} \text{LedgerContribution}(p)$$

Where $\text{LedgerContribution}(p)$ is defined as:

$$\text{LedgerContribution}(p) = \begin{cases}
+p.\text{amount} & \text{if } p.\text{status} = \text{'SUCCESS'} \text{ AND } p.\text{transaction\_type} = \text{'PAYMENT'} \\
-p.\text{amount} & \text{if } p.\text{status} = \text{'SUCCESS'} \text{ AND } p.\text{transaction\_type} \in (\text{'REFUND'}, \text{'REVERSAL'}) \\
0.00 & \text{if } p.\text{status} \in (\text{'PENDING'}, \text{'FAILED'}, \text{'BOUNCED'})
\end{cases}$$

And the outstanding balance is:

$$\text{Computed Balance Amount} = d.\text{net\_payable} - \text{Computed Paid Amount}$$

#### 3.4 Numerical Verification Walkthroughs

##### Scenario A: Partial Refund
- Assessment: `net_payable = ₹50,000.00`, `paid_amount = ₹0.00`, `balance_amount = ₹50,000.00`.
- Payment 1: ₹30,000.00, `type = 'PAYMENT'`, `status = 'SUCCESS'`.
  - Contribution: $+₹30,000.00$.
  - Dues: `paid_amount = ₹30,000.00`, `balance_amount = ₹20,000.00`, `status = 'PARTIALLY_PAID'`.
- Partial Refund: ₹10,000.00, `type = 'REFUND'`, `status = 'SUCCESS'`, `parent_payment_id = Payment 1`.
  - Payment 1 status remains `'SUCCESS'`.
  - Net Ledger: $+₹30,000.00 (\text{Payment 1}) - ₹10,000.00 (\text{Refund}) = \mathbf{+₹20,000.00}$.
  - Dues: `paid_amount = ₹20,000.00`, `balance_amount = ₹30,000.00`, `status = 'PARTIALLY_PAID'`.
  - Remaining $\text{AvailablePool}$ on Payment 1: $₹30,000.00 - ₹10,000.00 = ₹20,000.00$.

##### Scenario B: Full Refund (The Resolved Problem)
- Assessment: `net_payable = ₹10,000.00`, `paid_amount = ₹0.00`, `balance_amount = ₹10,000.00`.
- Payment 1: ₹10,000.00, `type = 'PAYMENT'`, `status = 'SUCCESS'`.
  - Contribution: $+₹10,000.00$.
  - Dues: `paid_amount = ₹10,000.00`, `balance_amount = ₹0.00`, `status = 'PAID'`.
- Full Refund: ₹10,000.00, `type = 'REFUND'`, `status = 'SUCCESS'`, `parent_payment_id = Payment 1`.
  - **Payment 1 status remains `'SUCCESS'`.**
  - Net Ledger: $+₹10,000.00 (\text{Payment 1}) - ₹10,000.00 (\text{Refund}) = \mathbf{₹0.00}$.
  - Dues: `paid_amount = ₹0.00`, `balance_amount = ₹10,000.00`, `status = 'UNPAID'`.
  - Remaining $\text{AvailablePool}$ on Payment 1: $₹10,000.00 - ₹10,000.00 = ₹0.00$.
  - *Result:* Paid amount evaluates to exactly zero; never negative; full historical audit trail preserved.

##### Scenario C: Payment Reversal (Dishonored Cheque)
- Student presents cheque for ₹25,000.00: `amount = ₹25,000.00`, `type = 'PAYMENT'`, `status = 'SUCCESS'`, `mode = 'CHEQUE'`.
  - Dues: `paid_amount = ₹25,000.00`, `balance_amount = ₹0.00`, `status = 'PAID'`.
- Bank dishonors cheque 3 days later.
- Reversal entered: `amount = ₹25,000.00`, `type = 'REVERSAL'`, `status = 'SUCCESS'`, `parent_payment_id = Cheque Payment`.
  - Cheque payment row remains in history as proof of presentation.
  - Net Ledger: $+₹25,000.00 - ₹25,000.00 = \mathbf{₹0.00}$.
  - Dues: `paid_amount = ₹0.00`, `balance_amount = ₹25,000.00`, `status = 'UNPAID'`.
  - Reversal locked: exactly one reversal permitted per parent payment.

##### Scenario D: Reversal Requested After Partial Refund (The ₹10,000 / ₹4,000 / ₹10,000 Problem)
- Original payment $P$: ₹10,000.00 (`amount = 10000.00`, `type = 'PAYMENT'`, `status = 'SUCCESS'`).
- Partial refund $R_1$: ₹4,000.00 (`amount = 4000.00`, `type = 'REFUND'`, `status = 'SUCCESS'`, `parent_payment_id = P.id`).
- Ledger state before reversal:
  - `paid_amount = ₹6,000.00`, `balance_amount = ₹4,000.00`.
  - $\text{AvailablePool}(P) = 10,000.00 - 4,000.00 - 0.00 = \mathbf{₹6,000.00}$.
- Subsequent reversal request $V_1$: ₹10,000.00 (e.g. student bank chargeback).
- Execution & Validation:
  - Validation check: $10,000.00 \le \text{AvailablePool}(P) \ (6,000.00) \implies \mathbf{FALSE}$.
  - **The ₹10,000.00 reversal request is strictly REJECTED with HTTP 422**.
  - Error Response: `{"error": "REVERSAL_EXCEEDS_AVAILABLE_POOL", "max_reversal_allowed": "6000.00"}`.
  - Permitted reversal of ₹6,000.00 succeeds:
    - Reversal row inserted: `amount = 6000.00`, `type = 'REVERSAL'`, `status = 'SUCCESS'`.
    - Net Ledger: $+10,000.00 - 4,000.00 - 6,000.00 = \mathbf{₹0.00}$.
    - Dues: `paid_amount = ₹0.00`, `balance_amount = ₹10,000.00`, `status = 'UNPAID'`.
    - Invariant: Zero negative paid drift.
- **Chargeback Accounting & Non-Duplication of Liabilities:**
  - If an external bank forces an involuntary ₹10,000.00 chargeback clawback:
    1. The primary fee due reversal against $P$ is capped at **₹6,000.00** (the available pool), restoring the original fee due $D_1$ to `paid_amount = 0.00` and `balance_amount = 10,000.00` (`status = 'UNPAID'`).
    2. The original fee due $D_1$ now fully represents the student's entire unpaid tuition liability of ₹10,000.00.
    3. The residual ₹4,000.00 clawed back by the bank is an **External Banking Settlement Deficit** (cash over-disbursement) between the institution and its merchant bank. It is resolved via banking dispute representment (submitting proof of refund) and logged in `audit_logs`.
    4. **NO auxiliary fee due is created in `student_fee_dues`**. Creating an auxiliary fee due of ₹4,000.00 would falsely bill the student ₹14,000.00 total for a ₹10,000.00 course, double-counting the liability.
    5. This guarantees that:
       a) The same tuition liability is never counted twice.
       b) `student_fee_dues` records strictly represent valid curriculum fee structures.
       c) The check constraint `CHECK (paid_amount >= 0.00)` is permanently satisfied.

##### Scenario E: Four Numerical Edge Cases
1. **Partial Refund Followed by Reversal:** Payment ₹10,000.00 $\to$ Refund ₹4,000.00 ($\text{AvailablePool} = ₹6,000.00$) $\to$ Reversal ₹6,000.00 $\to$ Net paid = ₹0.00. Permitted.
2. **Full Refund Followed by Reversal Attempt:** Payment ₹10,000.00 $\to$ Full refund ₹10,000.00 ($\text{AvailablePool} = ₹0.00$) $\to$ Reversal request for any amount $> ₹0.00$ rejected with HTTP 422.
3. **Reversal Attempt After Multiple Partial Refunds:** Payment ₹20,000.00 $\to$ Refund 1 ₹5,000.00 $\to$ Refund 2 ₹7,000.00 ($\text{AvailablePool} = ₹8,000.00$) $\to$ Reversal request of ₹10,000.00 rejected with HTTP 422. Max allowed reversal = ₹8,000.00.
4. **Concurrent Refund and Reversal Requests:** Fired concurrently at $T_0$. Parent payment row lock (`SELECT ... FOR UPDATE`) serializes access. Winner executes and decrements pool; loser validates against reduced pool and is safely rejected if exceeding residual balance. Zero overdraw.

---

### 4. Critical Precision Correction: Elimination of JavaScript Floating-Point Arithmetic

#### 4.1 The Technical Vulnerability
Previous code examples utilized native JavaScript IEEE 754 operations:
```javascript
const newPaidAmount = (parseFloat(due.paid_amount) + paymentAmount).toFixed(2);
const newBalanceAmount = (parseFloat(due.net_payable) - parseFloat(newPaidAmount)).toFixed(2);
```
- In binary floating point, decimal fractions cannot be represented exactly:
  - `0.1 + 0.2 === 0.30000000000000004`
  - `19.99 * 100 === 1998.9999999999998`
  - `1.005.toFixed(2) === "1.00"` (fails banker's rounding; truncates instead of rounding to `1.01`).
- In institutional billing with partial payments, installment plans, and percentage fee concessions, accumulated rounding errors trigger unexpected database check constraint violations (`CHECK (balance_amount >= 0.00)`) or leave residual balances of ₹0.01 that prevent accounts from achieving `PAID` status.

#### 4.2 Mandated Architectural Standards

##### 1. Database Column Precision
- All monetary values are defined as **`DECIMAL(12, 2)`** across:
  - `fee_structures` (`tuition_fee`, `total_fee`, etc.)
  - `student_fee_dues` (`gross_amount`, `concession_amount`, `net_payable`, `paid_amount`, `balance_amount`)
  - `fee_payments` (`amount`)
- Allows exact values up to ₹9,999,999,999.99 with exact 2-decimal scale.

##### 2. MySQL Driver Configuration
- The Node.js database pool (`mysql2`) must specify `decimalNumbers: false` (default behavior).
- MySQL `DECIMAL` values are returned to Node.js as **exact strings** (e.g., `"10000.00"`), never converted into JavaScript numbers.

##### 3. Application Precision Library (`decimal.js`)
- All calculations must be performed using **`decimal.js`**:
  ```javascript
  import Decimal from 'decimal.js';

  Decimal.set({
    precision: 20,
    rounding: Decimal.ROUND_HALF_UP, // Commercial rounding: 0.5 rounds away from zero
    toExpNeg: -7,
    toExpPos: 21
  });
  ```
- Conversions to query parameters use `decimalInstance.toFixed(2)`, which returns an exact string representation.

##### 4. Alternative Implementation: Integer Minor Units (Paise)
- For backend services requiring zero external dependencies, calculations may operate in integer **Paise** (1 INR = 100 Paise) using native `BigInt`:
  ```javascript
  function toPaise(str) {
    const [int, frac = ''] = str.split('.');
    return BigInt(int) * 100n + BigInt((frac + '00').slice(0, 2));
  }
  function fromPaise(paise) {
    const s = paise.toString().padStart(3, '0');
    return `${s.slice(0, -2)}.${s.slice(-2)}`;
  }
  ```

---

### 5. Payment and Refund Idempotency Architecture

#### 5.1 Idempotency Key & Request Fingerprinting Design
- **Idempotency Key:** `idempotency_key VARCHAR(128) NULL UNIQUE` on `fee_payments`.
  - Transmitted via HTTP header `Idempotency-Key` (UUIDv4).
  - Covers **both payment collections and refund disbursements**.
- **Request Fingerprinting:** `request_fingerprint CHAR(64) NULL` with index `idx_payments_fingerprint` on `fee_payments`.
  - Canonical SHA-256 hash generated over normalized parameters:
    $$\text{Fingerprint} = \text{SHA-256}\Big(\text{"operation\_type\|target\_id\|normalized\_amount\|currency\|payment\_mode\|reference"}\Big)$$
  - Normalization rules:
    - `operation_type`: Uppercase (`PAYMENT`, `REFUND`, `REVERSAL`).
    - `target_id`: Integer string (`due_id` for payment; `parent_payment_id` for refund/reversal).
    - `normalized_amount`: Exact 2-decimal string (e.g., `"10000.00"`).
    - `currency`: Uppercase (`"INR"`).
    - `payment_mode`: Uppercase (`"UPI"`, `"CASH"`, `"CARD"`, `"CHEQUE"`, `"ONLINE_TRANSFER"`).
    - `reference`: Trimmed string or empty string `""`.
  - Example: `SHA256("PAYMENT|101|10000.00|INR|UPI|REC-2026-001")`.

#### 5.2 Transaction Flow & Lifecycle:

```
[ Client Request: Header "Idempotency-Key: uuid-123" + Payload ]
                              │
                              ▼
        ┌───────────────────────────────────────────┐
        │ Compute Canonical SHA-256 Fingerprint     │
        │ Query fee_payments for idempotency_key    │
        └───────────────────────────────────────────┘
                              │
               ┌──────────────┴──────────────┐
               ▼                             ▼
         [ Key Exists ]               [ Key Does Not Exist ]
               │                             │
        ┌──────┴──────┐                      ▼
        ▼             ▼             ┌─────────────────────────────────┐
   [ Fingerprint [ Fingerprint      │ Begin MySQL ACID Transaction    │
     Matches ]     Mismatches /     │ 1. Lock parent record FOR UPDATE│
        │          NULL Stored ]    │ 2. Compute balances via Decimal │
        ▼             │             │ 3. Update student_fee_dues      │
   Return Cached      ▼             │ 4. Insert into fee_payments with│
      Receipt     Reject Request    │    key AND request_fingerprint  │
   HTTP 200/201   HTTP 409 Conflict │ 5. Commit Transaction           │
   No Ledger Mod  Payload Tampered  └────────────────┬────────────────┘
                                                     │
                                                     ▼
                                         ┌───────────────────────┐
                                         │ On Commit: Return 201 │
                                         │ On Error:  Rollback   │
                                         └───────────────────────┘
```

#### 5.3 Concurrency Race Condition Handling
If two identical requests arrive simultaneously:
1. Both find no existing row in the pre-check.
2. Both begin transactions and attempt to insert into `fee_payments` with the same `idempotency_key`.
3. The unique index `uq_payments_idempotency` guarantees that MySQL allows **only one insert to succeed**.
4. The second thread receives MySQL error `ER_DUP_ENTRY (1062)`.
5. The catch block initiates rollback, re-queries `fee_payments` for the winning transaction's receipt, and evaluates the stored fingerprint:
   - **FAIL SAFELY:** If the stored `request_fingerprint` is NULL, missing, or mismatched, it is **strictly rejected with HTTP 409 Conflict**.
   - If the stored fingerprint matches the incoming fingerprint, it returns the original result with HTTP 200 OK.
6. Under no circumstance can a duplicate payment or refund be committed.

---

### 6. Attendance Coordination, Deadlock Prevention & Cleanup

#### 6.1 Entity Roles & Verification
- `attendance_slot_reservations` (Table #22): Coordinates section-level period claims.
  - `UNIQUE (section_id, semester_id, session_date, slot_number, session_type)`
  - `reservation_scope: ENUM('WHOLE_SECTION', 'SUBGROUP_PARTITIONED')`
- `attendance_sessions` (Table #23):
  - References `attendance_slot_reservations(id)` via `attendance_slot_id`.
  - `UNIQUE (attendance_slot_id, sub_group)` ensures no duplicate subgroup sessions.

#### 6.2 Deadlock Prevention via Canonical Lock Ordering
When multiple threads reschedule or claim slots simultaneously, deadlocks occur if locks are acquired in arbitrary sequence (e.g., Thread 1 locks Slot 1 then Slot 2; Thread 2 locks Slot 2 then Slot 1).
To prevent deadlocks:
> **Rule:** Every transaction locking multiple attendance slots must acquire locks in a strict **Canonical Ascending Key Order**:
> `ORDER BY section_id ASC, semester_id ASC, session_date ASC, slot_number ASC, session_type ASC`.

#### 6.3 The 7-Step Atomic Session Rescheduling Protocol
When moving an attendance session from `old_slot` to `new_slot`:
1. **Sort Keys:** Deterministically sort the old and new slot compound keys in ascending lexicographical order.
2. **Begin ACID Transaction:** Start transaction at `READ COMMITTED` or `REPEATABLE READ`.
3. **Acquire Locks in Sorted Order:** Lock both slot reservations sequentially via `SELECT ... FOR UPDATE`. If the new slot has no reservation row, insert one with `INSERT IGNORE` or handle `1062` gracefully, then lock it.
4. **Scope Validation:**
   - If session is `ALL` and new slot is `SUBGROUP_PARTITIONED` $\implies$ Abort & Rollback (HTTP 409 Conflict).
   - If session is Subgroup and new slot is `WHOLE_SECTION` $\implies$ Abort & Rollback (HTTP 409 Conflict).
   - If session is Subgroup and target subgroup is already present $\implies$ Abort & Rollback (HTTP 409 Conflict).
5. **Reassign Session:** `UPDATE attendance_sessions SET attendance_slot_id = :newSlotReservationId WHERE id = :sessionId;`
6. **Automated Source Cleanup:** Query remaining sessions on the vacated slot:
   ```sql
   SELECT COUNT(*) FROM attendance_sessions WHERE attendance_slot_id = :oldSlotReservationId;
   ```
   If count is 0, execute `DELETE FROM attendance_slot_reservations WHERE id = :oldSlotReservationId;`
7. **Commit Transaction:** Release all locks and return HTTP 200 OK.

#### 6.4 Lock-First Atomic Reservation Cleanup Protocol
When an attendance session is deleted, cancelled, or rescheduled:
```sql
-- Step 1: Acquire row lock on parent reservation FIRST (blocks concurrent session inserts)
SELECT id, reservation_scope FROM attendance_slot_reservations WHERE id = :slotReservationId FOR UPDATE;

-- Step 2: Reassign or delete child session under held reservation lock
DELETE FROM attendance_sessions WHERE id = :sessionId;

-- Step 3: Check remaining child sessions under that same held lock
SELECT COUNT(*) INTO @active_count 
FROM attendance_sessions 
WHERE attendance_slot_id = :slotReservationId;

-- Step 4: Purge reservation ONLY if count is exactly zero
IF @active_count = 0 THEN
    DELETE FROM attendance_slot_reservations WHERE id = :slotReservationId;
END IF;
```
Because the reservation row is locked `FOR UPDATE` from Step 1, a reservation can NEVER be deleted while another concurrent transaction is creating a session against it.

#### 6.5 Concurrency Recoverability & Bounded Retry Standard
Relational database engines under high concurrency can encounter transient deadlocks (`1213: ER_LOCK_DEADLOCK`) or lock wait timeouts (`1205: ER_LOCK_WAIT_TIMEOUT`) due to secondary-index gap locking.
The architecture enforces:
1. **Bounded Automatic Retries:** Maximum 3 attempts per transaction.
2. **Jittered Exponential Backoff:** Delay formula $T = 2^{\text{attempt}} \times 50\text{ms} + \text{random}(0, 30\text{ms})$.
3. **Safe Recovery:** On error 1213 or 1205, rollback transaction immediately, back off, and re-execute. If retries are exhausted, fail safely with HTTP 503/409 without corrupted state.
4. Unprovable claims of "zero deadlocks under every isolation level" are formally replaced with verified **transactional recoverability and state consistency**.

---

### 7. MySQL Server Version Verification

#### 7.1 Rectification of Client vs. Server Build
- **The Issue:** Prior documents claimed compatibility with "MySQL Community Server 26.10.x".
- **The Fact:** "26.10.x" corresponds to a development client build / MySQL Workbench packaging version. There is no official MySQL Server 26.x.
- **Audit Decision:** The target MySQL Server Version is officially marked as **UNVERIFIED**.

#### 7.2 Instructions for Database Administrator & Developers
Prior to executing Phase 2 physical DDL migration scripts, the developer must execute:
```sql
SELECT VERSION();
```
*(Do not execute this command during this architecture audit phase).*

#### Documented Server Compatibility Standards:
- **MySQL Community Server 8.0.x (General Availability)**
- **MySQL Community Server 8.4 LTS (Long-Term Support)**
- **MySQL Community Server 9.x (Innovation Release)**
- Mandatory Engine: `ENGINE = InnoDB`
- Mandatory Collation: `CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci`

---

### 8. Evidence-Based Implementation Readiness Verdict

```
+---------------------------------------------------------------------------------------+
|                               TECHNICAL AUDIT VERDICT                                 |
+---------------------------------------------------------------------------------------+
|  VERDICT: READY FOR DATABASE IMPLEMENTATION (Pending Institutional Board Sign-Off)    |
+---------------------------------------------------------------------------------------+
```

#### Detailed Justification:
1. **Mathematical Consistency:** The universal ledger reconciliation formula eliminates all negative paid balances and preserves complete transaction history across payments, full refunds, partial refunds, and reversals.
2. **Numeric Safety:** Native JavaScript floating-point math has been eliminated in favor of `decimal.js` arbitrary precision and `DECIMAL(12, 2)` column precision.
3. **Engine-Level Concurrency:** Attendance slot conflicts are serialized at the InnoDB storage engine level via `attendance_slot_reservations` with canonical lock ordering.
4. **Idempotency Guarantee:** Both payments and refunds are protected by global unique idempotency keys.
5. **Document Synchronization:** All six authoritative documents reflect the identical 42-table schema.

---

### 9. Pending Governance Decisions Requiring Human Sign-Off

Before generating physical DDL scripts and initializing `studentmodule_db`, the user/institution must formally approve:

1. **Table Count Expansion (41 to 42 Tables):** Formal approval of Entity #22 `attendance_slot_reservations` to guarantee engine-enforced concurrency safety.
2. **Parent Portal Provisioning Policy:** Approval of the on-demand portal activation model (`parents.user_id NULL` until guardian registers).
3. **Semester Promotion Authority:** Confirmation that semester promotion requires manual HOD sign-off.
4. **Permanent Transaction Immutability:** Confirmation that original payment records remain permanently stored with `status = 'SUCCESS'`, using compensating records for all refunds and chargebacks.

> [!NOTE]
> **Next Step:** Awaiting explicit user approval before proceeding to Phase 2 – Database Implementation.

