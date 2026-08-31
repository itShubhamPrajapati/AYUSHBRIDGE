# AYUSH SkillBridge — Database Architecture & Schema Specification

> **SIH26044:** *Portal for Academia–Industry Collaboration for Skill Mapping, Internships and Placement*  
> **Database Engine:** Supabase PostgreSQL

---

## 1. Domain Model Overview

AYUSH SkillBridge implements a normalized, relational database architecture centered on **evidence-driven capability verification**. The database structure is divided into four logical domains:

1. **Identity & Organizational Structure:** Managing multi-role user profiles (`student`, `industry`, `faculty`, `institution`, `admin`), academic institutions, and departments.
2. **Skill Taxonomy & Competency Standards:** Controlled classification of AYUSH and healthcare skills, categories, standardized career roles, and baseline role-skill competency mappings.
3. **Student Capability & Skill Genome Foundation:** Tracking computed student skill levels and multidimensional confidence/freshness scores.
4. **Proof-of-Skill Evidence:** Decoupled audit trail of verified artifacts (assessments, clinical challenges, certificates, interviews, mentor reviews).

```text
[Institutions] ──1:N──> [Departments]
     │                      │
    1:N                    1:N
     │                      │
     └───> [Profiles] <─────┘
              │
             1:N
              ├───────────┐
              │           │
              ▼           ▼
      [Student Skills] [Skill Evidence]
              │           │
             N:1         N:1
              │           │
              └───> [Skills] <─── N:1 ─── [Skill Categories]
                      ▲
                      │ N:1
                 [Role Skills]
                      │ N:1
                      ▼
               [Career Roles]
```

---

## 2. Table Specifications

### 2.1 Identity & Organization Tables

#### `institutions`
Stores accredited AYUSH academic colleges, universities, and research institutes.
- `id` (UUID, PK)
- `name` (TEXT, NOT NULL)
- `short_name` (TEXT)
- `type` (`institution_type`, NOT NULL)
- `location` (TEXT, NOT NULL)
- `website_url` (TEXT)
- `is_verified` (BOOLEAN, NOT NULL DEFAULT FALSE)
- `created_at` / `updated_at` (TIMESTAMPTZ)

#### `departments`
Academic departments within institutions (e.g., Kayachikitsa, Dravyaguna, Panchakarma).
- `id` (UUID, PK)
- `institution_id` (UUID, FK -> `institutions.id` ON DELETE CASCADE)
- `name` (TEXT, NOT NULL)
- `code` (TEXT, NOT NULL)
- `created_at` / `updated_at` (TIMESTAMPTZ)
- **Constraint:** `UNIQUE (institution_id, code)`

#### `profiles`
Primary identity profile linked 1-to-1 with Supabase `auth.users`.
- `id` (UUID, PK)
- `auth_user_id` (UUID, NOT NULL UNIQUE)
- `role` (`app_role`, NOT NULL DEFAULT 'student')
- `full_name` (TEXT, NOT NULL)
- `avatar_url` (TEXT)
- `phone` (TEXT)
- `bio` (TEXT)
- `institution_id` (UUID, FK -> `institutions.id` ON DELETE SET NULL)
- `department_id` (UUID, FK -> `departments.id` ON DELETE SET NULL)
- `is_active` (BOOLEAN, NOT NULL DEFAULT TRUE)
- `created_at` / `updated_at` (TIMESTAMPTZ)

---

### 2.2 Skill Taxonomy Tables

#### `skill_categories`
High-level domain groupings for competencies.
- `id` (UUID, PK)
- `name` (TEXT, NOT NULL UNIQUE)
- `slug` (TEXT, NOT NULL UNIQUE)
- `description` (TEXT)
- `created_at` / `updated_at` (TIMESTAMPTZ)

#### `skills`
Canonical competency units. Student records reference canonical skill UUIDs rather than free-text strings.
- `id` (UUID, PK)
- `category_id` (UUID, FK -> `skill_categories.id` ON DELETE RESTRICT)
- `name` (TEXT, NOT NULL UNIQUE)
- `slug` (TEXT, NOT NULL UNIQUE)
- `description` (TEXT)
- `skill_type` (`skill_type`, NOT NULL DEFAULT 'core_domain')
- `aliases` (JSONB, NOT NULL DEFAULT '[]')
- `is_active` (BOOLEAN, NOT NULL DEFAULT TRUE)
- `created_at` / `updated_at` (TIMESTAMPTZ)

#### `career_roles`
Standardized industry and clinical roles.
- `id` (UUID, PK)
- `name` (TEXT, NOT NULL UNIQUE)
- `slug` (TEXT, NOT NULL UNIQUE)
- `description` (TEXT)
- `domain` (TEXT, NOT NULL DEFAULT 'AYUSH')
- `is_active` (BOOLEAN, NOT NULL DEFAULT TRUE)
- `created_at` / `updated_at` (TIMESTAMPTZ)

#### `role_skills`
Defines required competencies, minimum levels, and weights for matching algorithms.
- `id` (UUID, PK)
- `role_id` (UUID, FK -> `career_roles.id` ON DELETE CASCADE)
- `skill_id` (UUID, FK -> `skills.id` ON DELETE CASCADE)
- `importance` (INTEGER, CHECK `1 <= importance <= 100`)
- `is_mandatory` (BOOLEAN, NOT NULL DEFAULT FALSE)
- `minimum_level` (`skill_level`, NOT NULL DEFAULT 'intermediate')
- `created_at` (TIMESTAMPTZ)
- **Constraint:** `UNIQUE (role_id, skill_id)`

---

### 2.3 Student Skill Foundation & Evidence Tables

#### `student_skills`
Current computed capability state for a student.
- `id` (UUID, PK)
- `student_id` (UUID, FK -> `profiles.id` ON DELETE CASCADE)
- `skill_id` (UUID, FK -> `skills.id` ON DELETE CASCADE)
- `level` (`skill_level`, NOT NULL DEFAULT 'beginner')
- `confidence_score` (INTEGER, CHECK `0 <= confidence_score <= 100`)
- `freshness_score` (INTEGER, CHECK `0 <= freshness_score <= 100`)
- `industry_relevance_score` (INTEGER, CHECK `0 <= industry_relevance_score <= 100`)
- `self_declared` (BOOLEAN, NOT NULL DEFAULT TRUE)
- `created_at` / `updated_at` (TIMESTAMPTZ)
- **Constraint:** `UNIQUE (student_id, skill_id)`

#### `skill_evidence`
Concrete artifacts demonstrating student capability. Decoupled from `student_skills` to maintain a 1:N supporting audit trail.
- `id` (UUID, PK)
- `student_id` (UUID, FK -> `profiles.id` ON DELETE CASCADE)
- `skill_id` (UUID, FK -> `skills.id` ON DELETE CASCADE)
- `evidence_type` (`evidence_type`, NOT NULL)
- `title` (TEXT, NOT NULL)
- `description` (TEXT)
- `source_reference` (TEXT)
- `verification_status` (`verification_status`, NOT NULL DEFAULT 'pending')
- `confidence_score` (INTEGER, CHECK `0 <= confidence_score <= 100`)
- `evidence_date` (TIMESTAMPTZ, NOT NULL DEFAULT NOW())
- `metadata` (JSONB, NOT NULL DEFAULT '{}')
- `created_at` / `updated_at` (TIMESTAMPTZ)

---

## 3. Data Ownership & RBAC Model

The system uses an explicit PostgreSQL enum `app_role` (`student`, `industry`, `faculty`, `institution`, `admin`).
- **Identity Anchor:** `auth.uid()` from Supabase Auth is the single source of truth.
- **Role Authority:** Roles are persisted in `public.profiles.role`. Frontend metadata is never trusted for authorization.
- **Role Escalation Protection:** The database trigger `prevent_profile_role_escalation()` blocks any attempt by non-admin users to modify their assigned `role`.

| Role | Profile Access | Skills Access | Evidence Access | Taxonomy Access |
| :--- | :--- | :--- | :--- | :--- |
| **Student** | Own Profile (Read/Update) | Own Skills (Read/Write) | Own Evidence (Read/Write pending) | Read Active Taxonomy |
| **Industry** | Own Profile | Projections via Match Engine (No raw table access) | Authorized Proofs (No raw table access) | Read Active Taxonomy |
| **Faculty** | Own Profile | Read Institutional Student Skills | Read Institutional Student Evidence | Read Active Taxonomy |
| **Institution** | Read Institutional Members | Read Institutional Student Skills | Read Institutional Evidence | Read Active Taxonomy |
| **Admin** | Full CRUD | Full CRUD | Full CRUD | Full Taxonomy CRUD |

---

## 4. Row Level Security (RLS) Philosophy

1. **Mandatory RLS:** RLS is enabled on all tables (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).
2. **Security Definer Helpers:** Helper functions (`public.get_auth_role()`, `public.is_admin()`, `public.get_user_institution_id()`) are executed with explicit `SET search_path = public, pg_temp`.
3. **Strict Student Isolation:** Students cannot read, insert, update, or delete other students' private records.
4. **Immutable Verification Status:** Students can only edit or delete evidence records while `verification_status = 'pending'`. Once verified or rejected by faculty/mentor/admin, students cannot tamper with the evidence.
5. **Authoritative Score Protection:** Database trigger `prevent_student_score_tampering()` prevents users from manually manufacturing high confidence or freshness scores.

---

## 5. Deletion & Foreign Key Behavior

- **`ON DELETE CASCADE`**:
  - `departments` cascade when parent `institution` is removed.
  - `role_skills` cascade when parent `career_roles` or `skills` are removed.
  - `student_skills` and `skill_evidence` cascade when the owning `profile` is deleted.
- **`ON DELETE RESTRICT`**:
  - `skills` restrict deletion if referenced by `skill_categories` (protects taxonomy integrity).
- **`ON DELETE SET NULL`**:
  - When an `institution` or `department` is removed, associated `profiles.institution_id` / `profiles.department_id` are set to `NULL` to preserve user accounts.

---

## 6. Indexing Strategy

Targeted B-Tree indexes support primary query access paths:
- `profiles(auth_user_id)`: Instant lookup during authenticated session initialization.
- `profiles(role, institution_id, department_id)`: High-performance role and institutional filtering.
- `skills(slug, category_id, is_active)`: Fast taxonomy resolution.
- `role_skills(role_id, skill_id)`: Optimized joins for matching engine queries.
- `student_skills(student_id, skill_id)`: Rapid profile genome computation.
- `skill_evidence(student_id, skill_id, verification_status)`: Fast evidence audit and pending verification queues.

---

## 7. Privacy Boundaries & Data Protection

AYUSH SkillBridge enforces a tiered privacy model to ensure that student source-of-truth capability and evidence records remain strictly confidential:

```text
[Student Private Source Data]
  ├── profiles (Private contact info, bio, auth_user_id)
  ├── student_skills (Raw skill records & self-declarations)
  └── skill_evidence (Private submissions, reports, files)
            │
            ▼
[Automated Evaluation & Scoring Engine (Server-Only)]
  ├── Computes Skill Genome & confidence vectors
  ├── Evaluates verified challenge submissions
  └── Enforces deterministic eligibility conditions
            │
            ▼
[Controlled Recruiter / Industry Projections (Upcoming Phases)]
  ├── Explicitly authorized candidate cards
  ├── Verified Skill Genome badges
  └── Match explanations ("Why Not Me?" feedback)
```

### Privacy Matrix:
- **Public Directory Scope:**
  - `institutions`, `departments`, `skill_categories`, `skills`, `career_roles`, `role_skills`.
  - Accessible anonymously and by all authenticated roles.
  - Contains zero personally identifiable information (PII).
- **Student Private Scope:**
  - `profiles`, `student_skills`, `skill_evidence`.
  - Strictly isolated to the owning student (`auth.uid() = auth_user_id`).
  - Blocked completely from anonymous users and cross-student queries.
- **Institutional & Departmental Scope:**
  - Institution administrators and faculty can query student profiles, skills, and evidence **only within their own verified institution** (`institution_id = public.get_user_institution_id()`).
- **Industry & Recruiter Scope:**
  - Recruiter accounts have **zero direct access** to raw student profile tables or student skill tables.
  - Recruiter interactions in future phases will operate strictly through controlled, authorized projection views and direct-apply applications.
- **Admin Scope:**
  - Platform administrators have full oversight across all entities for support, verification, and audit purposes.

---

## 8. Future Module Extension Points

The normalized Phase 2 & 2.1 schema is designed to seamlessly integrate with subsequent SIH26044 phases:
- **Phase 3 (Skill Genome Engine):** Aggregates `student_skills` and `skill_evidence` into multidimensional capability vectors.
- **Phase 4 (Proof-of-Skill Submissions):** Ingests project repositories, certificates, and challenge outputs into `skill_evidence`.
- **Phase 5 (Explainable Opportunity Matching):** Matches `role_skills` against `student_skills` with deterministic eligibility formulas.
- **Phase 6 (Adaptive AI Interview):** Writes verified interview transcripts and scorecards into `skill_evidence`.
- **Phase 7 (Curriculum Intelligence):** Compares `departments` aggregate student skill genomes against `career_roles` industry demand.
