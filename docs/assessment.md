# AYUSH SkillBridge — Assessment Engine Specification
## SIH26044 — Phase 4, 4.1 & 4.2 Deterministic Assessment Framework

---

## 1. Overview & Architectural Principles

The Assessment Engine in AYUSH SkillBridge provides a **fully deterministic, reproducible, and verifiable evaluation platform** for AYUSH healthcare candidates. 

### Core Security & Product Directives:
1. **Zero Non-Deterministic / LLM Scoring**: Questions are authored with explicit schema structures and scored algorithmically on the server.
2. **Answer Key Isolation**: Authoritative answer keys (`correct_answer`, scenario point rubrics) are strictly isolated behind database boundaries. Direct `SELECT` on `assessment_questions` is forbidden for standard clients. Question delivery queries the `student_assessment_questions` view which strictly omits answer keys and explanations and filters active questions.
3. **Atomic Transactional Submission**: Assessment submissions are processed atomically through the `submit_assessment_attempt` PostgreSQL `SECURITY DEFINER` function with search_path hardening and caller ownership validation.
4. **Privilege Revocation**: Default `PUBLIC` and `anon` execute privileges on submission RPCs and views are revoked. Access is restricted strictly to `authenticated`.
5. **Authoritative Evidence Lineage**: Assessment evidence (`skill_evidence`) cannot be forged or self-declared by clients. Evidence is generated solely upon verified submission.

---

## 2. Assessment Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> InProgress: Start Assessment Attempt
    InProgress --> InProgress: Save Answer Selection
    InProgress --> Submitted: submit_assessment_attempt (Atomic RPC)
    InProgress --> Expired: Server Duration Timeout
    Submitted --> [*]: Verified Evidence & Skill Snapshots Generated
```

### Attempt Lifecycle Stages:
1. **Initialization (`startAssessmentAction`)**:
   - Checks for existing `in_progress` attempt for `(student_id, assessment_id)`.
   - If found, resumes the session with previously stored answers.
   - If none exists, creates an `in_progress` attempt row in `assessment_attempts`.
   - Queries `student_assessment_questions` safe view (completely isolating `correct_answer`).
2. **In-Progress Autosave (`saveAnswerAction`)**:
   - Upserts `assessment_answers` records (`attempt_id`, `question_id`, `answer_value`).
   - Validates that the caller owns the attempt and that `status = 'in_progress'`.
   - Blocked by `trg_answer_immutability` trigger if attempt is already submitted or expired.
3. **Atomic Evaluation & Submission (`submit_assessment_attempt` RPC)**:
   - Authenticates caller via `auth.uid()`.
   - Validates active assessment status (`assessments.is_active = TRUE`).
   - Checks server-side time duration (`NOW() > started_at + (duration + 5min grace)`).
   - If already submitted, returns existing score idempotently without duplicate writes.
   - Computes deterministic scores using internal answer keys.
   - Updates `assessment_attempts` status to `submitted`.
   - Marks answers with `is_correct` and `points_awarded`.
   - Generates verified `skill_evidence` records with unique conflict avoidance.
   - Updates `student_skills` and writes historical `skill_snapshots`.

---

## 3. Answer Key Security & View Architecture

```
[ Browser Client ]
       │
       ▼ (Direct REST or Server Action)
[ student_assessment_questions VIEW ] ───► Public columns ONLY (No correct_answer, No explanations)
       │
[ assessment_questions TABLE ] ◄────────── Locked by RLS (Admin / SECURITY DEFINER RPC only)
```

- **Underlying Table**: `assessment_questions` — Access restricted by RLS policy. Direct SELECT by regular authenticated students is rejected.
- **Safe View**: `student_assessment_questions` — Selectable strictly by `authenticated` users, excludes `correct_answer` and `explanation`, and enforces `WHERE q.is_active = TRUE AND a.is_active = TRUE`.
- **Authoritative Pipeline**: Server actions and the `submit_assessment_attempt` RPC run with isolated security definer privileges to score answers against canonical keys.

---

## 4. Question Formats & Scoring Rubric

### 4.1 Single Choice (`single_choice`)
- **Structure**: JSON array of options `{ id: string, text: string }`.
- **Authoritative Key**: `{"option_id": "opt_a"}`.
- **Evaluation**: Exact match yields `question.points`; otherwise `0`.

### 4.2 Multiple Choice (`multiple_choice`)
- **Structure**: JSON array of options.
- **Authoritative Key**: `{"option_ids": ["opt_a", "opt_b", "opt_c"]}`.
- **Evaluation**: Exact set comparison. All correct options must be selected with no extraneous incorrect options to receive `question.points`.

### 4.3 Clinical / Research Scenario (`scenario`)
- **Structure**: JSON array of decision options.
- **Authoritative Key**: `{"option_points": {"opt_a": 15, "opt_b": 7, "opt_c": 0}}`.
- **Evaluation**: Awards points dynamically based on predetermined clinical protocol quality (e.g. best practice vs partial response vs contraindicated action).

---

## 5. Timing, Immutability & Anti-Forgery Guarantees

1. **Server Duration Enforcement**:
   - Elapsed time is measured against PostgreSQL `started_at` and server `NOW()`. Client clock tampering cannot extend the valid assessment window.
2. **Submitted Attempt Immutability**:
   - Database trigger `trg_attempt_immutability` blocks any modifications to score, percentage, or status on submitted/expired attempts.
   - Database trigger `trg_answer_immutability` blocks answer insertions or updates on submitted/expired attempts.
3. **Evidence Anti-Forgery**:
   - RLS policy `skill_evidence_insert_non_assessment` forbids direct client insertion of `evidence_type = 'assessment'` or `verification_status = 'verified'`.
   - Unique index `uq_skill_evidence_assessment` guarantees idempotency on `(student_id, skill_id, source_reference)`.
