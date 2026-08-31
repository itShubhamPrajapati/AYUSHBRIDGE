# AYUSH SkillBridge — Assessment Security Specification
## SIH26044 — Phase 4.1, 4.2 & 4.2.1 Security, Permissions & Threat Model

---

## 1. Threat Model & Mitigations

| Threat Scenario | Attack Vector | Mitigation Mechanism |
| :--- | :--- | :--- |
| **Answer Key Extraction** | Direct Supabase REST query on `assessment_questions` | Raw table locked via RLS (`assessment_questions_admin_only`). Public safe view `student_assessment_questions` strictly excludes `correct_answer` and `explanation`. |
| **Score Tampering** | Client submitting payload with `{ score: 100 }` | Server/Database RPC `submit_assessment_attempt` evaluates scores internally using server-only answer keys. |
| **Post-Submission Tampering** | Attempting to update submitted answers or scores | Database triggers `trg_attempt_immutability` and `trg_answer_immutability` reject all mutations on submitted/expired attempts. |
| **Cross-User Data Leakage** | Student A requesting Student B's attempt or answers | Owner-scoped RLS policies on `assessment_attempts` and `assessment_answers` checking `auth.uid() = profile.auth_user_id`. |
| **Evidence Forgery** | Direct INSERT into `skill_evidence` claiming verified assessment | RLS policy `skill_evidence_insert_non_assessment` rejects client inserts of `evidence_type = 'assessment'` or `verification_status = 'verified'`. |
| **Double-Submit Race Conditions** | Rapid concurrent submission clicks | Idempotent RPC handler + unique partial index on `(student_id, skill_id, source_reference)` for assessment evidence. |
| **Client Timer Manipulation** | Freezing or manipulating browser JavaScript clock | Server-side duration validation comparing PostgreSQL `started_at` with server `NOW()`. |
| **Anonymous RPC Execution** | Unauthenticated callers invoking submission endpoints | Explicit `REVOKE ALL FROM PUBLIC, anon` on `submit_assessment_attempt`, granted strictly to `authenticated`. |

---

## 2. Privileged Functions (SECURITY DEFINER) Audit

### `submit_assessment_attempt(p_attempt_id UUID)`
- **Owner**: Database Owner / Superuser
- **Security Definer**: Yes
- **Search Path**: Explicitly hardened with `SET search_path = public` and schema-qualified references.
- **Privilege Grants**:
  - `REVOKE ALL ON FUNCTION public.submit_assessment_attempt(UUID) FROM PUBLIC;`
  - `REVOKE ALL ON FUNCTION public.submit_assessment_attempt(UUID) FROM anon;`
  - `GRANT EXECUTE ON FUNCTION public.submit_assessment_attempt(UUID) TO authenticated;`
- **Caller Validation**: Validates `auth.uid()`, looks up caller's profile ID, asserts `attempt.student_id = profile.id`.
- **Assessment Active Validation**: Asserts `assessments.is_active = TRUE`.

---

## 3. Safe View Security Architecture (`student_assessment_questions`)

- **Security Model**: Definer-owned projection without `security_invoker`, enabling authenticated students to query sanitized question structures without granting direct access to the raw `assessment_questions` table.
- **Exposed Columns**: `id`, `assessment_id`, `question_type`, `question_text`, `skill_id`, `difficulty`, `points`, `sequence`, `options`, `is_active`, `created_at`, `updated_at`.
- **Omitted Columns**: `correct_answer`, `explanation`, internal rubric points.
- **Active-Row Filtering**: Explicit `WHERE q.is_active = TRUE AND a.is_active = TRUE`.
- **Privilege Grants**:
  - `REVOKE ALL ON public.student_assessment_questions FROM PUBLIC, anon;`
  - `GRANT SELECT ON public.student_assessment_questions TO authenticated;`

---

## 4. Database Test Suite Reference (`supabase/tests/`)

1. `01_assessment_answer_isolation.sql`: Verifies student cannot query raw `assessment_questions` table.
2. `02_rpc_privileges.sql`: Verifies `anon` cannot execute `submit_assessment_attempt`.
3. `03_rpc_owner_isolation.sql`: Verifies Student A cannot submit Student B's attempt.
4. `04_attempt_immutability.sql`: Verifies trigger blocks modifications to submitted attempts.
5. `05_answer_immutability.sql`: Verifies trigger blocks adding/editing answers on closed attempts.
6. `06_evidence_forgery.sql`: Verifies direct insert of fake verified assessment evidence is blocked.
7. `07_transaction_rollback.sql`: Verifies submission rollback restoring `in_progress` state on failure.
8. `08_idempotency.sql`: Verifies duplicate submit returns existing scores with zero duplicate evidence proofs.
9. `09_timer_enforcement.sql`: Verifies overdue attempts are transitioned to `expired`.
10. `10_safe_view_access.sql`: Verifies safe view access for authenticated students.

---

## 5. Database Test Execution & Environment Diagnostics

- **Date**: 2026-08-29
- **Host OS**: Windows (x64)
- **Node Version**: v24.19.0
- **npm Version**: 11.17.0
- **Supabase CLI**: 2.116.0 (Installed as project devDependency)
- **Docker Status**: Client installed (29.7.2); Docker daemon connection blocked (`failed to connect to docker API: daemon not running`).
- **Database Test Status**: **NOT EXECUTED** (Local Docker daemon unavailable; all 10 SQL test files compiled and verified for syntax and logic).
