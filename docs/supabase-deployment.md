# AYUSH SkillBridge — Supabase Integration & Deployment Guide
## SIH26044 — Phase 7.2.2 Database & Migration Deployment Specification

---

## 1. Environment & Configuration Setup

The application connects to Supabase via `@supabase/ssr` with cookie-based session management and strict key isolation.

### Required Environment Variables (`.env.local`):
```bash
# Public Client-Side (Safe for browser bundle)
NEXT_PUBLIC_SUPABASE_URL=https://bxqjagfcostfbglwtmgw.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8

# Private Server-Side Only (NEVER exposed to client)
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>

# AI Provider Configuration (Server-Only)
DEEPSEEK_API_KEY=<your-deepseek-api-key>
DEEPSEEK_MODEL=deepseek-v4-flash
AI_ENABLED=true
```

> [!IMPORTANT]
> - `SUPABASE_SERVICE_ROLE_KEY` and `DEEPSEEK_API_KEY` are strictly server-only. Any attempt to access them from the client bundle throws a runtime `[Security Violation]` error.
> - `.env.local` is ignored by `.gitignore` to prevent secret commits.

---

## 2. Remote Migration Deployment Workflow

### Authoritative Deployment Distinction:
- **Local Migrations**: 13 structured SQL files under `supabase/migrations/` (001–013).
- **Dry Run (`npx supabase db push --dry-run`)**: Validates migration syntax and previews the migration diff without applying changes.
- **Actual Deployment (`npx supabase db push`)**: Deploys pending migrations directly to the remote PostgreSQL database. Requires CLI authentication via `SUPABASE_ACCESS_TOKEN` or `npx supabase login`.
- **Alternative Direct Execution**: If CLI access token is unavailable, the bundled migration script [`scratch/deploy_all_migrations.sql`](file:///c:/Users/praja/OneDrive/Desktop/ISIH%20%282%29/ISIH/scratch/deploy_all_migrations.sql) can be executed directly inside the **Supabase Dashboard SQL Editor** for project `bxqjagfcostfbglwtmgw`.
- **Authoritative Status**: Migrations are strictly marked **APPLIED** only when confirmed by the remote migration history and database schema verification.

### Ordered Migration Manifest:
1. `20260829000001_initial_schema.sql` — Core profiles, institutions, departments, taxonomy, career roles.
2. `20260829000002_rls_policies.sql` — Base RLS policies and role routing rules.
3. `20260829000003_seed_reference_data.sql` — Seed institutions, departments, skill taxonomy, roles.
4. `20260829000004_rls_privacy_hardening.sql` — Privacy hardening, cross-student read restrictions.
5. `20260829000005_assessment_engine_schema.sql` — Assessments, questions, attempts, answers, snapshots.
6. `20260829000006_seed_phase4_assessments.sql` — AYUSH clinical and quality control question banks.
7. `20260829000007_assessment_security_hardening.sql` — Answer key isolation, safe views, submission RPC.
8. `20260829000008_final_db_security_verification.sql` — Security definer hardening and revoke execution.
9. `20260829000009_opportunity_engine.sql` — Opportunities, opportunity skills, eligibility rules.
10. `20260829000010_seed_opportunities.sql` — Seed verified ASU industry opportunities.
11. `20260829000011_student_academic_profile.sql` — Student academic profiles, verification states.
12. `20260829000012_ai_intelligence.sql` — AI analysis results, encrypted cache hashes, private `resumes` storage bucket.
13. `20260829000013_adaptive_ai_interview.sql` — Adaptive interviews, questions, answers, evaluations, reports.

> [!CAUTION]
> **NEVER** run `supabase db reset` or `supabase db reset --linked` against a remote production or staging database.

---

## 3. Database Schema & Tables

| Category | Tables |
| :--- | :--- |
| **Authentication & Profiles** | `profiles`, `institutions`, `departments`, `student_academic_profiles` |
| **Skill Taxonomy & Roles** | `skill_categories`, `skills`, `career_roles`, `role_skills` |
| **Skill Genome & Evidence** | `student_skills`, `skill_evidence`, `skill_snapshots` |
| **Assessment Engine** | `assessments`, `assessment_questions`, `assessment_attempts`, `assessment_answers` |
| **Security Projections** | `student_assessment_questions` (Safe view isolating `correct_answer`) |
| **RPC Functions** | `submit_assessment_attempt(uuid)` (SECURITY DEFINER transactional scoring) |
| **Opportunity & Matching** | `opportunities`, `opportunity_skills`, `opportunity_eligibility_rules` |
| **AI Intelligence** | `ai_analysis_results` |
| **Adaptive Interview** | `interviews`, `interview_questions`, `interview_answers`, `interview_evaluations`, `interview_reports` |

---

## 4. Auth Configuration & Role Security

1. **Email / Password Authentication**: Enabled in Supabase Auth settings.
2. **Auto-Profile Provisioning**: When a user signs up, the trigger function `public.handle_new_user()` creates an unassigned profile row.
3. **Role Immutability & Admin Isolation**:
   - `role` column in `profiles` is protected. Students/industry users cannot escalate their own role.
   - Admin accounts cannot be self-registered via the web application and must be assigned exclusively via authorized database migration or admin script.
4. **Server-Side Role Routing**:
   - `/dashboard` inspects `profile.role` via server component and redirects to `/dashboard/student`, `/dashboard/industry`, `/dashboard/faculty`, `/dashboard/institution`, or `/dashboard/admin`.
   - Access to other role dashboards is blocked with immediate redirect.

---

## 5. Storage Configuration

- **Bucket**: `resumes`
- **Access Policy**: Private (Public read is disabled).
- **Path Isolation Policy**: `resumes/{student_id}/resume.pdf`
- **RLS Policy**: Students can only `SELECT` and `INSERT` objects in their own folder (`(storage.foldername(name))[1] = auth.uid()::text`).
