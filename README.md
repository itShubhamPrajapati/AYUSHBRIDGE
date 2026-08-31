# AYUSH SkillBridge (SIH 26044)
### *Portal for Academia–Industry Collaboration for Skill Mapping, Internships and Placement*

[![Next.js](https://img.shields.io/badge/Next.js-16.3.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.8-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0.9-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_16-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-3.7_Flash-8E75C2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-576_Tests_Passed-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

---

## 📌 Executive Summary

**AYUSH SkillBridge** is an **evidence-based, closed-loop Academia–Industry Skill Intelligence and Placement Network** developed for **Smart India Hackathon (SIH) Problem Statement 26044**, sponsored by the **Ministry of Ayush, Government of India**.

Unlike conventional job portals that rely on unverified keyword resumes, AYUSH SkillBridge replaces static claims with **deterministic, mathematically verifiable capability tracking**. It maps candidate skills against canonical AYUSH taxonomies (covering Ayurveda, Yoga & Naturopathy, Unani, Siddha, and Homoeopathy), evaluates competency via clinical OSCE assessments, tracks supervised 5-milestone internships, conducts adaptive multimodal AI interviews, and delivers real-time talent intelligence to universities and policymakers.

```mermaid
flowchart LR
    A[Industry Opportunity<br/>Demand & Clinical Competencies] --> B[Standardized Skill Taxonomy<br/>5 Canonical Domains]
    B --> C[Student Clinical OSCE<br/>& Evidence Engine]
    C --> D[Deterministic Skill Genome<br/>0-100 Confidence Index]
    D --> E[Explainable Matcher<br/>& Direct Apply Gatekeeper]
    E --> F[Adaptive Gemini AI<br/>Technical Interview Agent]
    F --> G[5-Milestone Supervised<br/>Clinical Internship]
    G --> H[Verified Portfolio<br/>& Institutional Analytics]
    H -.-> A
```

---

## 🏛️ Multi-Tenant Stakeholder Ecosystem

The platform enforces strict Row-Level Security (RLS) and server-side role validation across five distinct user personas:

| Persona | Primary Role & Portal Route | Core Capabilities |
| :--- | :--- | :--- |
| **AYUSH Scholar** | `/dashboard/student` | Skill Genome tracking, clinical OSCE evaluations, explainable job matching, direct apply unlocking, voice/text AI mock interviews, 5-milestone internship tracker, verifiable digital portfolio. |
| **Clinical & Corporate Industry** | `/dashboard/industry` | Competency-based opportunity publisher, explainable candidate ranking, recruiter ATS pipeline, milestone review, 5D clinical evaluation rubrics, industry training courses. |
| **Academic Faculty** | `/dashboard/faculty` | Cohort skill genome matrix, student evidence verification, National Faculty Development Programs (FDPs), inter-institutional research and clinical sabbatical registry. |
| **Institution Placement Cell** | `/dashboard/institution` | 8-perspective institutional analytics, skill gap bridges, industry demand vs supply matrix, privacy-preserved student roster, external LMS/SIS integration hub. |
| **Ministry Policymaker / Admin** | `/dashboard/admin` | Multi-tenant system governance, national AYUSH skill genome intelligence, domain shortage heatmaps, audit log integrity, sanitized telemetry CSV export. |

---

## 📐 System Architecture

The architecture maintains a strict boundary between public browser components, server-side business logic, deterministic evaluation engines, isolated AI inference, and database security policies:

```mermaid
flowchart TD
    subgraph ClientLayer [Client Layer - Light-Only Institutional UI]
        Browser[Browser Client / Web Speech API]
        UI[Tailwind CSS v4 / shadcn UI Primitives]
    end

    subgraph AppRouter [Next.js 16 App Router & Server Actions]
        Proxy[Proxy Middleware / Auth Guard]
        RSC[React Server Components]
        Actions[Server Actions - 'use server']
        ZodVal[Zod Validation Layer]
    end

    subgraph DeterministicEngines [Deterministic Domain Engines]
        GenomeEngine[Skill Genome & Confidence Engine]
        MatchEngine[Explainable 5D Matching Engine]
        AssessEngine[OSCE Scoring & Evaluation Engine]
        InternEngine[5-Milestone Internship & Certificate Engine]
        IntegrationsHub[External Provider Adapter Hub]
    end

    subgraph AIServiceLayer [AI Orchestrator - Advisory Boundary]
        AIOrchestrator[Multi-Provider AI Orchestrator]
        Gemini[Google Gemini 3.7 / 3.5 Flash]
        DeepSeek[DeepSeek V4 Flash Fallback]
        Groq[Groq Llama 3.3 / Qwen Fallback]
    end

    subgraph DatabaseLayer [Supabase / PostgreSQL 16 Infrastructure]
        Auth[Supabase Auth & Session Management]
        RLS[Row-Level Security - 46 Tables]
        RPC[Privileged Atomic RPCs]
        SafeViews[Answer-Isolated Views]
        Storage[Private Storage - 'student-documents']
    end

    Browser --> Proxy --> RSC --> Actions --> ZodVal
    ZodVal --> GenomeEngine & MatchEngine & AssessEngine & InternEngine & IntegrationsHub
    Actions -.-> AIOrchestrator --> Gemini & DeepSeek & Groq
    GenomeEngine & MatchEngine & AssessEngine & InternEngine --> RPC & RLS & SafeViews
    Actions --> Storage
    RLS & RPC --> Auth
```

---

## 🧬 Canonical AYUSH Skill Genome Engine

The **Skill Genome** is an immutable, multi-dimensional competency model for every student, replacing unstructured text resumes with deterministic signals.

```text
Student Skill Genome = f(Level, Confidence Score, Freshness Index, Verified Evidence Count)
```

```mermaid
flowchart TD
    subgraph EvidenceSources [Verified Inputs]
        E1[Clinical OSCE Assessment] --> Engine
        E2[Academic Transcripts] --> Engine
        E3[Supervised Internship Milestone] --> Engine
        E4[Faculty Endorsement] --> Engine
        E5[Certified Industry Training] --> Engine
    end

    subgraph Engine [Deterministic Skill Genome Engine]
        CalcLevel[Level Threshold Hierarchy: none(0) → beginner(1) → intermediate(2) → advanced(3) → expert(4)]
        CalcConf[Confidence Score: 0-100 Mathematical Formula]
        CalcFresh[Temporal Freshness: 100 - (0.05 × Inactive Days)]
    end

    subgraph OutputState [Skill Node State]
        Met[✅ MET: Student Level ≥ Required Level]
        Partial[🟡 PARTIAL: Student Level > 0 but < Required Level]
        Missing[🔴 MISSING: Student Level = none / unassessed]
    end

    Engine --> Met & Partial & Missing
```

* **Confidence Score Formula**: Weighted average of formal coursework ($w_1=0.25$), standardized OSCE attempts ($w_2=0.45$), faculty endorsements ($w_3=0.15$), and industry-verified evidence items ($w_4=0.15$).
* **Temporal Freshness**: Decays at $0.05\%$ per day of inactivity after a 90-day grace period, ensuring skills reflect active clinical practice without erasing historical records.
* **Skill Gap Identification**: Compares student genome nodes against employer job specifications, categorizing each required competency as **Met**, **Partial**, or **Missing**, complete with actionable remediation links.

---

## 🎯 Explainable Opportunity Matching & Direct Apply Gatekeeper

### Authoritative Matching Mathematical Model
The match score between an AYUSH scholar and an industry opportunity is calculated deterministically:

$$\text{Skill Match } (\%) = \text{round}\left( \frac{\sum (\text{importance}_i \times \text{satisfaction}_i)}{\sum \text{importance}_i} \times 100 \right)$$

Where:
$$\text{satisfaction}_i = \begin{cases} 1.0 & \text{if } \text{studentRank}_i \ge \text{requiredRank}_i \\ \frac{\text{studentRank}_i}{\text{requiredRank}_i} & \text{if } \text{studentRank}_i > 0 \\ 0.0 & \text{if unassessed / missing} \end{cases}$$

### Direct Apply Unlocking Invariants
Direct Apply is strictly locked until a candidate satisfies all **5 Hard Prerequisites**:

```mermaid
flowchart LR
    A[1. 100% Skill Match] --> Gatekeeper{Direct Apply<br/>Unlocked?}
    B[2. All Mandatory Skills Met] --> Gatekeeper
    C[3. ≥1 Verified Proof per Mandatory Skill] --> Gatekeeper
    D[4. Academic Eligibility PASS<br/>Degree, Batch, CGPA] --> Gatekeeper
    E[5. Valid Recruiter Route<br/>Email or Career URL] --> Gatekeeper

    Gatekeeper -- Yes --> Unlocked[🟢 DIRECT APPLY UNLOCKED<br/>Submit 1-Click Application]
    Gatekeeper -- No --> Locked[🔒 LOCKED: Display Structured<br/>'Why Not Me?' Diagnostic Blockers]
```

---

## 📝 Deterministic Clinical OSCE & Assessment Engine

Standardized objective clinical evaluations test diagnostic accuracy, clinical protocol knowledge, and pharmacovigilance.

```mermaid
sequenceDiagram
    autonumber
    actor Student as AYUSH Scholar
    participant Browser as Assessment Player UI
    participant View as Safe View (student_assessment_questions)
    participant Action as saveAnswerAction / submitAssessmentAction
    participant RPC as submit_assessment_attempt (Privileged RPC)
    participant Genome as Skill Genome Ledger
    participant Evidence as skill_evidence Table

    Student->>Browser: Selects Clinical Assessment
    Browser->>View: Fetches questions (options randomized, answers EXCLUDED)
    Student->>Browser: Selects options & submits attempt
    Browser->>Action: Dispatches encrypted answer payload
    Action->>RPC: Executes atomic scoring transaction
    Note over RPC: Evaluates answers against protected answer keys inside Postgres
    RPC->>Genome: Updates student_skills & recalculates confidence
    RPC->>Evidence: Generates immutable verified evidence proof (score, hash, timestamp)
    RPC-->>Browser: Returns deterministic scorecard (Score %, Pass/Fail, Verified ID)
```

* **Answer-Key Protection**: The `student_assessment_questions` view strips `correct_answer_id` and grading rationales. Answer evaluation occurs solely within Postgres transactions via `submit_assessment_attempt`.
* **Idempotency**: Duplicate submissions for the same attempt return identical deterministic results without duplicating skill evidence proofs.

---

## 🤖 Adaptive Gemini AI Technical Interview Agent

The interview agent conducts interactive technical, situational, and behavioral mock interviews tailored to the candidate's target job role and skill gaps.

```mermaid
flowchart TD
    subgraph Inputs [Interview Context]
        Role[Target Career Role]
        Gaps[Candidate Skill Gaps]
        History[Transcript History]
        Lang[Language: English / Hindi / Hinglish]
    end

    subgraph AIOrchestrator [AI Agent Pipeline]
        Grounding[1. Adaptive Question Grounding<br/>Tailored to Clinical Role & Gap]
        CandidateAns[2. Candidate Voice/Text Response]
        Evaluation[3. Multi-Metric Clinical Evaluation<br/>Relevance, Correctness, Completeness, Clarity, Signal]
        GapDetection{Missing Clinical<br/>Parameters?}
        FollowUp[4. Dynamic Contextual Follow-Up Generation]
        Report[5. 360° Competency Scorecard & Transcript]
    end

    Inputs --> Grounding --> CandidateAns --> Evaluation --> GapDetection
    GapDetection -- Yes --> FollowUp --> CandidateAns
    GapDetection -- No --> Report
```

### Multilingual & Voice Capabilities
* **Languages**: English, Hindi, and Hinglish.
* **Speech Processing**: Browser-native Web Speech API (`SpeechRecognition` & `SpeechSynthesis`) for zero-latency client-side voice interaction with automatic fallback to text entry.
* **Prompt Injection Defense**: Multi-layered input sanitizer strips system prompt override tokens and maintains strict evaluator persona boundaries.

---

## ⚖️ AI Authority Boundary vs. Deterministic Invariants

AYUSH SkillBridge enforces a strict architectural division between probabilistic AI assistance and authoritative state management:

| Domain Area | AI Responsibility (Advisory Only) | Deterministic Engine (Authoritative) |
| :--- | :--- | :--- |
| **Skill Scores & Levels** | Suggests taxonomy matches from resume text. | **Calculated purely by mathematical formulas in Postgres.** |
| **Eligibility & Matching** | Generates human-readable match summaries. | **Evaluated via discrete numeric satisfaction equations.** |
| **Direct Apply Access** | Explains missing requirements in natural language. | **Enforced strictly by binary condition state machine.** |
| **Assessment Grading** | Suggests question ideas during authoring. | **Scored deterministically against verified answer keys in Postgres.** |
| **Role Authorization** | None. AI has zero access to role claims. | **Enforced by Supabase Auth and PostgreSQL RLS policies.** |
| **Evidence Validation** | None. Cannot certify evidence independently. | **Requires faculty signature, OSCE pass, or employer approval.** |

---

## 🏥 Supervised 5-Milestone Clinical Internship Lifecycle

Internships bridge academic theory and clinical practice through structured tracking:

```mermaid
stateDiagram-v2
    [*] --> Applied: Scholar Applies
    Applied --> Selected: Recruiter Approves
    Selected --> Active: Mentor Assigned & Milestones Seeded
    
    state Active {
        [*] --> Milestone1: Patient History & Prakriti Analysis
        Milestone1 --> Milestone2: Diagnostic Formulation & Nadi Pariksha
        Milestone2 --> Milestone3: Panchakarma / Therapeutic Protocol
        Milestone3 --> Milestone4: Case Documentation & Pharmacovigilance
        Milestone4 --> Milestone5: Clinical Outcome & Discharge Summary
    }

    Active --> Evaluation: All 5 Milestones Approved
    Evaluation --> Completed: 5D Mentor Evaluation Completed
    Completed --> Certified: Certificate Generated (AYUSH-CERT-XXXXX) & Skill Boosted
    Certified --> [*]
```

* **5D Clinical Evaluation Rubric**: Mentors score interns across 5 domains (1–5 scale): Diagnostic Accuracy, Therapeutic Planning, Patient Safety, Clinical Documentation, and Professional Ethics.
* **Verified Completion Certificate**: Generates a tamper-resistant completion certificate ID (`AYUSH-CERT-[YEAR]-[HASH]`), registers a verified proof in `skill_evidence`, and updates the student's Skill Genome.

---

## 💼 Industry Recruiter Portal & Candidate ATS

Recruiters manage candidate pipelines with full status audit history:

```text
saved ──► initiated ──► applied ──► screening ──► shortlisted ──► interview ──► selected / rejected / withdrawn
```

* **Candidate Discovery**: Discovers qualified scholars ranked by explainable match percentage, verified evidence count, and OSCE evaluation scores.
* **Application Review & Audit History**: Every status transition logs `from_status`, `to_status`, `changed_by_profile_id`, `notes`, and timestamp in `application_status_history`.

---

## 📊 Institutional & Policymaker Analytics Portals

### Institutional Placement Cell (`/dashboard/institution/analytics`)
1. **Skill Distribution**: Population breakdown across beginner, intermediate, advanced, and expert tiers.
2. **Clinical Assessments**: OSCE pass rates, attempt counts, and average scores.
3. **Industry Learning**: Enrollment counts, active learners, and completion certifications.
4. **Placement Pipeline**: Scholars classified into Application Ready, Nearly Ready, Developing, and Not Started.
5. **Skill Gap Bridges**: Identifies high-frequency competency deficits and maps them directly to active industry training courses.
6. **Demand vs. Supply Matrix**: Compares live employer opportunity demand against qualified student inventory.
7. **Department Performance**: Cross-department benchmarking across BAMS, BHMS, BUMS, and BNYS programs.
8. **Student Roster**: Privacy-preserved roster redacting confidential contact info while presenting verified credentials.

### National AYUSH Skill Intelligence (`/dashboard/admin/analytics`)
* **State & Domain Benchmarking**: Macro intelligence across Ayurveda, Yoga, Unani, Siddha, and Homoeopathy.
* **Supply Tier Classification**: Automatically flags competencies as *Strong Supply*, *Moderate Supply*, *Skill Shortage*, or *Critical Deficit*.
* **Sanitized Telemetry Export**: One-click export of system-wide analytics data to CSV and JSON formats.

---

## 🔌 External LMS / SIS / ERP Integrations Hub

The platform includes an extensible, provider-agnostic integration adapter hub:

| Provider Type | Adapter Name | Data Synchronized |
| :--- | :--- | :--- |
| **Learning Management (LMS)** | `Moodle AYUSH Adapter`, `Canvas LMS Connector` | Course enrollments, module completion status, quiz scores. |
| **Certification Authorities** | `National AYUSH Board (NABH/CCIM)` | Certified clinical competencies, state registration numbers. |
| **Student Information (SIS/ERP)** | `National University ERP Adapter` | Academic degrees, CGPA, batch year, department rosters. |

* **Idempotent Sync Engine**: Computes SHA-256 payload hashes (`payload_hash`) to ensure repeated synchronizations only update modified records while logging audit runs in `integration_sync_runs`.

---

## 🗄️ Database Architecture (46 Tables)

```mermaid
erDiagram
    profiles ||--o{ student_skills : "owns"
    profiles ||--o{ student_academic_profiles : "has"
    profiles ||--o{ student_applications : "submits"
    profiles ||--o{ internship_participations : "participates"
    profiles ||--o{ interviews : "takes"
    
    skills ||--o{ student_skills : "categorized_as"
    skills ||--o{ role_skills : "required_by"
    skills ||--o{ opportunity_skills : "demanded_by"
    skills ||--o{ skill_evidence : "evidenced_for"
    skill_categories ||--o{ skills : "contains"
    
    assessments ||--o{ assessment_questions : "contains"
    assessments ||--o{ assessment_attempts : "attempted_in"
    assessment_attempts ||--o{ assessment_answers : "records"
    
    opportunities ||--o{ opportunity_skills : "specifies"
    opportunities ||--o{ opportunity_eligibility_rules : "governed_by"
    opportunities ||--o{ student_applications : "receives"
    
    student_applications ||--o{ application_status_history : "tracks"
    student_applications ||--o| internship_participations : "transitions_to"
    
    internship_participations ||--o{ internship_milestones : "divided_into"
    internship_participations ||--o{ internship_mentor_feedback : "evaluated_by"
    internship_participations ||--o| internship_completion_records : "certified_by"
    
    interviews ||--o{ interview_questions : "contains"
    interviews ||--o{ interview_answers : "records"
    interviews ||--o{ interview_evaluations : "scores"
    interviews ||--o| interview_reports : "summarized_in"
    
    learning_programs ||--o{ learning_program_skills : "teaches"
    learning_programs ||--o{ learning_enrollments : "enrolls"
    
    collaboration_opportunities ||--o{ collaboration_opportunity_skills : "requires"
    collaboration_opportunities ||--o{ faculty_collaboration_applications : "receives"
    
    integration_providers ||--o{ integration_connections : "configures"
    integration_connections ||--o{ integration_sync_runs : "executes"
    integration_connections ||--o{ integration_external_records : "persists"
```

### Complete 46 Database Tables Directory
1. `profiles` &bull; 2. `departments` &bull; 3. `institutions` &bull; 4. `skill_categories` &bull; 5. `skills` &bull; 6. `student_skills` &bull; 7. `skill_snapshots` &bull; 8. `skill_evidence` &bull; 9. `career_roles` &bull; 10. `role_skills` &bull; 11. `assessments` &bull; 12. `assessment_questions` &bull; 13. `assessment_attempts` &bull; 14. `assessment_answers` &bull; 15. `opportunities` &bull; 16. `opportunity_skills` &bull; 17. `opportunity_eligibility_rules` &bull; 18. `student_academic_profiles` &bull; 19. `ai_analysis_results` &bull; 20. `interviews` &bull; 21. `interview_questions` &bull; 22. `interview_answers` &bull; 23. `interview_evaluations` &bull; 24. `interview_reports` &bull; 25. `student_applications` &bull; 26. `application_status_history` &bull; 27. `learning_programs` &bull; 28. `learning_program_skills` &bull; 29. `learning_enrollments` &bull; 30. `learning_evidence_requests` &bull; 31. `collaboration_opportunities` &bull; 32. `collaboration_opportunity_skills` &bull; 33. `faculty_collaboration_applications` &bull; 34. `collaboration_participation` &bull; 35. `student_documents` &bull; 36. `student_projects` &bull; 37. `student_achievements` &bull; 38. `student_portfolio_settings` &bull; 39. `internship_participations` &bull; 40. `internship_milestones` &bull; 41. `internship_mentor_feedback` &bull; 42. `internship_completion_records` &bull; 43. `integration_providers` &bull; 44. `integration_connections` &bull; 45. `integration_sync_runs` &bull; 46. `integration_external_records`.

---

## 🛠️ Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router, Turbopack) | `16.3.3` | High-performance React server components, proxy middleware, and server actions. |
| **UI Library** | React | `19.2.8` | Component rendering and client interactivity. |
| **Language** | TypeScript | `5.8.2` | Strict end-to-end type safety with zero `any` leaks. |
| **Styling** | Tailwind CSS | `4.0.9` | CSS-first light-only institutional design system. |
| **Database & Auth** | Supabase PostgreSQL | `16.x` (`^2.49.1`) | Multi-tenant relational storage, RLS policies, views, and auth sessions. |
| **Server Auth** | `@supabase/ssr` | `0.5.2` | Cookie-based session management across Server Components and Server Actions. |
| **AI Providers** | `@google/genai` | `^2.19.0` | Primary Google Gemini 3.7 / 3.5 Flash inference with DeepSeek / Groq fallback. |
| **Validation** | Zod | `3.24.2` | Runtime schema validation across server actions, forms, and AI outputs. |
| **Charts** | Recharts | `2.15.1` | Interactive data visualization for institutional and policymaker dashboards. |
| **Icons** | Lucide React | `1.37.0` | Accessible vector icons. |
| **Testing** | Vitest | `3.0.7` | Fast unit, integration, and security invariant test runner. |

---

## 📂 Repository Directory Tree

```text
AYUSHBRIDGE/
├── .env.example                               # Environment template (public vs server-only)
├── .gitignore                                 # Git ignore rules
├── eslint.config.mjs                          # Strict ESLint configuration
├── next.config.ts                             # Next.js Turbopack configuration
├── package.json                               # Dependencies and test scripts
├── tsconfig.json                              # TypeScript strict configuration
├── vitest.config.ts                           # Vitest testing configuration
├── docs/                                      # Forensic architectural documentation
│   ├── ai-architecture.md
│   ├── assessment-security.md
│   ├── database.md
│   ├── final-demo-runbook.md
│   └── matching-engine.md
├── src/
│   ├── app/                                   # 38 Next.js Routes
│   │   ├── (auth)/                            # Login & Signup flows
│   │   ├── api/health/                        # Health check endpoint
│   │   ├── auth/callback/                     # OAuth / Auth callback
│   │   ├── dashboard/                         # Multi-Tenant Dashboards
│   │   │   ├── admin/                         # Policymaker & Governance Portal
│   │   │   ├── faculty/                       # Faculty Sabbaticals & FDPs
│   │   │   ├── industry/                      # Recruiter ATS & Internship Evaluation
│   │   │   ├── institution/                   # Institutional Analytics & LMS Integrations
│   │   │   └── student/                       # Scholar Competency & Career Portal
│   │   ├── onboarding/                        # Role Selection & Academic Setup
│   │   ├── portfolio/[shareToken]/            # Public Verified Portfolio Showcase
│   │   ├── globals.css                        # Light-Only Theme Variables
│   │   └── layout.tsx                         # Master Layout & Header
│   ├── components/
│   │   ├── ayush/                             # Domain-Specific UI Widgets
│   │   └── ui/                                # Accessible Primitives (Button, Card, Badge)
│   ├── lib/
│   │   ├── ai/                                # Gemini/DeepSeek/Groq Orchestrator
│   │   ├── application/                       # ATS & Application State Machine
│   │   ├── assessment/                        # OSCE Evaluation Engine
│   │   ├── auth/                              # Role-Based Authorization
│   │   ├── collaboration/                     # Faculty FDP Store & Actions
│   │   ├── institution/                       # Institutional Analytics Engine
│   │   ├── integrations/                      # LMS/SIS Provider Adapters
│   │   ├── internship/                        # 5-Milestone Internship Engine
│   │   ├── interview/                         # Adaptive Mock Interview Engine
│   │   ├── matching/                          # Pure Deterministic Matcher
│   │   ├── portfolio/                         # Digital Portfolio Ledger
│   │   └── supabase/                          # Server/Admin/Client Supabase Helpers
│   └── tests/                                 # 58 Test Suites (576 Test Cases)
└── supabase/
    └── migrations/                            # 23 Complete SQL Migration Files
```

---

## 🚀 Local Setup & Installation

### Prerequisites
* **Node.js**: `v20.x` or `v22.x` (LTS recommended)
* **npm**: `v10.x` or higher
* **Git**: `v2.x`
* **Supabase Account**: Free or Pro project instance ([supabase.com](https://supabase.com))

### 1. Clone the Repository
```bash
git clone https://github.com/itShubhamPrajapati/AYUSHBRIDGE.git
cd AYUSHBRIDGE
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Populate `.env.local` with your configuration:
```env
# Public Client Variables (Safe for Browser)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key

# Private Server-Only Variables (NEVER exposed to browser)
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# AI Provider Configuration (Server-Side Only)
AI_PROVIDER=auto
GEMINI_API_KEY=your-google-gemini-api-key
GEMINI_MODEL=gemini-3.7-flash

# Optional Fallbacks
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_MODEL=deepseek-v4-flash
GROQ_API_KEY=your-groq-api-key
```

### 4. Database Setup & Migrations
Execute the 23 SQL migration files located in `supabase/migrations/` sequentially via the Supabase SQL Editor or Supabase CLI:

```bash
# Using Supabase CLI (Optional)
supabase db push
```

### 5. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Verification & Test Suite Execution

The repository is covered by comprehensive Vitest test suites verifying every domain engine, scoring formula, RLS policy, and security invariant.

```bash
# Run strict TypeScript compilation check
npm run typecheck

# Run strict ESLint linter
npm run lint

# Run full automated test suite (58 files, 576 tests)
npm run test

# Compile production Next.js Turbopack bundle (38 routes)
npm run build
```

### Test Suite Summary
```text
Test Files  58 passed (58)
     Tests  576 passed (576)
  Duration  40.87s
  Coverage  End-to-End Type Safety, Scoring Invariants, RLS Policies, AI Injection Defense
```

---

## 🚢 Deployment to Vercel

1. Push your repository to GitHub: `https://github.com/itShubhamPrajapati/AYUSHBRIDGE.git`.
2. Import the project into the [Vercel Dashboard](https://vercel.com).
3. Set the Framework Preset to **Next.js**.
4. Configure the Environment Variables from `.env.local` in the Vercel Project Settings.
5. In Supabase Dashboard &rarr; **Authentication** &rarr; **URL Configuration**:
   * Add your Vercel production URL (e.g., `https://ayushbridge.vercel.app`) to **Site URL**.
   * Add `https://ayushbridge.vercel.app/auth/callback` to **Redirect URLs**.
6. Deploy!

---

## 🎬 SIH Live Demonstration Playbook

Follow this scripted 5-minute flow during live judging:

```mermaid
sequenceDiagram
    autonumber
    actor Jury as SIH Evaluation Jury
    actor Presenter as Team Presenter

    Note over Presenter: 1. Student Skill Genome & Matcher
    Presenter->>Presenter: Login as Student (Aarav Sharma - BAMS)
    Presenter->>Presenter: Open Skill Genome (/dashboard/student/skills) -> Show 0-100 confidence & verified proofs
    Presenter->>Presenter: Open Opportunities (/dashboard/student/opportunities) -> Show 94% Explainable Match Breakdown

    Note over Presenter: 2. Clinical OSCE Assessment & Evidence Generation
    Presenter->>Presenter: Open Assessments (/dashboard/student/assessments) -> Take clinical trial assessment
    Presenter->>Presenter: Submit answers -> Observe instant deterministic score & verified evidence creation

    Note over Presenter: 3. Adaptive Gemini AI Interview Agent
    Presenter->>Presenter: Open AI Interview (/dashboard/student/interview) -> Launch mock interview
    Presenter->>Presenter: Speak clinical answer -> Observe dynamic follow-up questioning & 360° scorecard

    Note over Presenter: 4. Industry Recruiter ATS & Internship Evaluation
    Presenter->>Presenter: Switch to Industry Portal (/dashboard/industry/internships)
    Presenter->>Presenter: Review intern milestones -> Execute 5D Clinical Evaluation -> Issue certificate

    Note over Presenter: 5. Institutional Analytics & Policymaker Dashboard
    Presenter->>Presenter: Switch to Institution Portal (/dashboard/institution/analytics) -> Show Demand vs Supply Matrix
    Presenter->>Presenter: Switch to Admin Portal (/dashboard/admin/analytics) -> Export National Telemetry CSV
```

---

## 📋 SIH 26044 Requirement Compliance Matrix

| Problem Statement Requirement | Architecture & Implementation | Implementation Status |
| :--- | :--- | :---: |
| **Comprehensive Skill Mapping** | 5 Canonical AYUSH domains, 40+ standardized skill nodes, confidence scoring. | ✅ FULLY IMPLEMENTED |
| **Clinical Competency Assessment** | Safe view OSCE evaluation engine, deterministic scoring in Postgres RPC. | ✅ FULLY IMPLEMENTED |
| **Skill Gap Identification** | Met / Partial / Missing classification with bridge course mapping. | ✅ FULLY IMPLEMENTED |
| **Opportunity Matching** | Pure mathematical weighted satisfaction with gating signals. | ✅ FULLY IMPLEMENTED |
| **Direct Apply Gatekeeping** | 5 strict prerequisites unlocking 1-click application submissions. | ✅ FULLY IMPLEMENTED |
| **Adaptive Mock Interviews** | Multimodal Gemini AI agent with voice STT/TTS and prompt injection defense. | ✅ FULLY IMPLEMENTED |
| **Clinical Internship Tracking** | 5-milestone lifecycle, 5D mentor rubrics, verified certificate generation. | ✅ FULLY IMPLEMENTED |
| **Recruiter ATS Pipeline** | 8-stage application tracking with audit status history ledger. | ✅ FULLY IMPLEMENTED |
| **Faculty Collaboration & FDP** | Inter-institutional research, clinical sabbaticals, cohort endorsements. | ✅ FULLY IMPLEMENTED |
| **Institutional Analytics** | 8 real-time perspectives, demand vs supply matrices, privacy rosters. | ✅ FULLY IMPLEMENTED |
| **National Skill Intelligence** | Ministry telemetry, domain shortage heatmaps, CSV/JSON data exports. | ✅ FULLY IMPLEMENTED |
| **External Integrations Hub** | Extensible adapter architecture with LMS/SIS demo connectors. | 🟢 IMPLEMENTED (Adapter Architecture) |

---

## 🔒 Security Invariants & Data Privacy

* **Zero Plaintext Answer Keys**: Protected via the `student_assessment_questions` view and privileged Postgres RPCs.
* **Row-Level Security (RLS)**: Active across all 46 tables with role-isolated policies.
* **Server-Only API Isolation**: All AI client secrets and Supabase service role keys use `import 'server-only'` to prevent browser leaks.
* **Privacy-Preserving Institutional Rosters**: Redacts personal contact information and file storage paths from institutional views while surfacing verified capabilities.
* **Audit Trail Hash-Chaining**: Milestone approvals, certificates, and external synchronization runs compute SHA-256 payload hashes to prevent tampering.

---

## 📄 License & Ownership

This project is developed for the **Smart India Hackathon (SIH) 2026** under Problem Statement **SIH 26044** for the **Ministry of Ayush, Government of India**.
