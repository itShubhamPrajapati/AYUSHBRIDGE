# AYUSH SkillBridge — Industry Opportunity Engine
## SIH26044 — Phase 5.1 Hardened Opportunity Governance Specification

---

## 1. Overview & Architectural Principles

The Industry Opportunity Engine provides an authoritative, structured bridge between AYUSH industry partners (hospitals, pharmaceutical manufacturers, wellness resorts, research councils) and verified AYUSH healthcare candidates.

### Core Principles:
1. **Not a Generic Job Board**: Opportunities are tied directly to canonical competencies from the master AYUSH Skill Taxonomy, with explicit proficiency levels (`beginner`, `intermediate`, `advanced`, `expert`), importance weights (1–100), and mandatory flags.
2. **Deterministic Eligibility & Matching**: Candidate suitability is calculated mathematically based on demonstrated skills, system-verified assessment proofs, and structured academic criteria.
3. **Application Readiness Distinction**: 100% Skill Match is **not** equivalent to Application Readiness. A candidate is marked `Application-Ready` only when:
   - Eligibility passes (authoritative CGPA, degree, batch, profile verification)
   - Every mandatory skill meets or exceeds the required level
   - Every mandatory skill has at least 1 verified evidence proof
   - Opportunity has a valid recruiter application route (email or URL)
4. **Authoritative Academic Profile Backing**: Student academic data is queried directly from `student_academic_profiles` table, preventing client spoofing.
5. **Demo Opportunity Flagging**: Demo opportunities carry `is_demo = true` and display a clear "Demo Opportunity" badge in discovery and detail views.
6. **Privacy-Preserving Recruiter Projection**: Recruiters discover candidates through an aggregated, privacy-safe projection (`CandidateMatchView`), strictly protecting personal contact details and raw private data.

---

## 2. Opportunity Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft: Recruiter Creates Opportunity
    Draft --> Published: Recruiter Publishes
    Published --> Closed: Recruiter Closes
    Closed --> Published: Recruiter Reopens
    Closed --> Archived: System / Admin Archives
```

### Lifecycle Stages:
- **`draft`**: Opportunity is private to the creating industry recruiter. Can be updated or deleted.
- **`published`**: Active opportunity discoverable by students and matched against active Skill Genomes.
- **`closed`**: Opportunity past deadline or filled. Inactive for new matches.
- **`archived`**: Historical opportunity retained for placement analytics.

---

## 3. Database Schema & RLS Matrix

### Tables
1. `opportunities`:
   - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
   - `industry_profile_id UUID NOT NULL REFERENCES profiles(id)`
   - `title TEXT NOT NULL`
   - `description TEXT NOT NULL`
   - `opportunity_type opportunity_type NOT NULL`
   - `domain TEXT NOT NULL`
   - `location TEXT NOT NULL`
   - `work_mode work_mode NOT NULL`
   - `duration TEXT NOT NULL`
   - `stipend TEXT`
   - `application_email TEXT`
   - `application_url TEXT`
   - `deadline TIMESTAMPTZ`
   - `status opportunity_status NOT NULL DEFAULT 'draft'`
   - `is_demo BOOLEAN NOT NULL DEFAULT false`
2. `opportunity_skills`:
   - `opportunity_id UUID REFERENCES opportunities(id)`
   - `skill_id UUID REFERENCES skills(id)`
   - `importance INTEGER (1-100)`
   - `is_mandatory BOOLEAN`
   - `minimum_level skill_level`
3. `opportunity_eligibility_rules`:
   - `opportunity_id UUID REFERENCES opportunities(id)`
   - `minimum_cgpa NUMERIC(4,2)`
   - `allowed_degrees JSONB`
   - `graduation_year_min INTEGER`, `graduation_year_max INTEGER`
   - `allowed_work_modes JSONB`
   - `requires_verified_profile BOOLEAN`
4. `student_academic_profiles`:
   - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
   - `profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE`
   - `degree TEXT NOT NULL`
   - `program TEXT`
   - `cgpa NUMERIC(4,2) NOT NULL`
   - `graduation_year INTEGER NOT NULL`
   - `verification_status verification_status NOT NULL DEFAULT 'verified'`

### RLS Policies
- **Industry Users**: Full CRUD over own opportunities where `industry_profile_id = caller_profile_id`. Recruiter candidate discovery strictly scoped to owned opportunities.
- **Students & Authenticated Users**: SELECT permissions on `status = 'published'` opportunities. SELECT/INSERT/UPDATE on own `student_academic_profiles`.
- **Admins**: Full administrative read and moderation capabilities.

---

## 4. Privacy & Candidate Discovery Model

When industry recruiters view candidate discovery rankings for an opportunity (`/dashboard/industry/opportunities/[id]/candidates`), the system delivers a controlled Data Transfer Object (`CandidateMatchView`):

```typescript
export interface CandidateMatchView {
  student_id: string;
  display_name: string;
  institution_name: string | null;
  department: string | null;
  match_score: number;
  match_coverage: number;
  overall_match: number;
  skill_match: number;
  verified_evidence_score: number;
  satisfied_skills: string[];
  partial_skills: string[];
  missing_skills: string[];
  eligibility_passed: boolean;
  mandatory_skills_met: boolean;
  application_readiness: boolean;
  why_ranked_summary: string[];
  blocker_codes: ReadinessBlockerCode[];
}
```
