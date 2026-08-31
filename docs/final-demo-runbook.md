# AYUSH SkillBridge — SIH 26044 Master Demo Runbook

**SIH Problem Statement ID:** 26044  
**Title:** "Portal for Academia - Industry collaboration for Skill Mapping, Internships and Placement"  
**Target Ministry:** Ministry of Ayush  
**Tech Stack:** Next.js (App Router), Supabase (Auth + PostgreSQL + RLS), Tailwind CSS, TypeScript, Web Speech API (Browser-Native STT/TTS), AI Multi-Provider Router (DeepSeek, Groq, Gemini).

---

## 1. Quick Start & Local Verification

### Step 1: Environment Setup
Ensure your `.env.local` file contains valid Supabase, Groq, DeepSeek, and Gemini API keys:
```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
GROQ_API_KEY=...
DEEPSEEK_API_KEY=...
GEMINI_API_KEY=...
```

### Step 2: Start Development Server
```bash
npm run dev
# Server listening at http://localhost:3000
```

### Step 3: Run Full Automated Verification
```bash
npm test
npm run typecheck
npm run lint
node scripts/verify-routes.js
```

---

## 2. Judge & Evaluator Live Demonstration Walkthrough

### Scenario 1: Student Skill Genome & Adaptive Voice AI Mock Interview
1. **Navigate to Student Skill Genome:**  
   Open `http://localhost:3000/dashboard/student/skills`.  
   Observe canonical AYUSH skills (Panchakarma, Nadi Pariksha, Herbal Drug Standardization) with proof-backed evidence tags and confidence freshness decay scores.
2. **Launch Conversational Voice AI Interview:**  
   Open `http://localhost:3000/dashboard/student/interview`.  
   Click **"Start Adaptive Voice Interview"**.  
   - Observe **Stateful 8-State Machine**: Generating $\to$ Speaking Avatar $\to$ Listening Waveform $\to$ Processing $\to$ Dynamic Adaptive Follow-up.
   - Speak your answer via browser-native **Web Speech STT** or type in the live transcript editor.
   - Listen to the interviewer speak back via **Browser-Native Web Speech TTS**.
   - Complete 3 adaptive turns and review the **5-Dimensional Score Gauge** (Technical, Clinical, Communication, Safety, Readiness).
   - Verify that the Skill Genome is **never mutated** by AI interview scores.

### Scenario 2: Explainable Opportunity Matching & Recruitment Pipeline
1. **Navigate to Industry Opportunities:**  
   Open `http://localhost:3000/dashboard/student/opportunities`.  
   Review explainable match scores calculated against opportunity requirements.
2. **Track Applications in Industry Pipeline:**  
   Open `http://localhost:3000/dashboard/industry/recruitment`.  
   View candidate stages: `Applied` $\to$ `Shortlisted` $\to$ `Interviewed` $\to$ `Selected`.

### Scenario 3: Phase O — Internship Lifecycle, Mentor Feedback & Verified Completion
1. **Student Internship Workspace:**  
   Open `http://localhost:3000/dashboard/student/internships`.  
   Select active internship $\to$ View deliverable progress bar, structured milestones, intern clinical notes submission, and periodic 5D mentor evaluations.
2. **Industry Supervisor Management Workspace:**  
   Open `http://localhost:3000/dashboard/industry/internships`.  
   Click on enrolled intern:
   - Assign/change supervisor.
   - Add new clinical milestones with relative weights (1-5).
   - Record periodic 5D evaluations (Technical, Professionalism, Communication, Discipline, Problem Solving).
   - Click **"Final Review & Complete"** $\to$ Generates permanent, tamper-resistant completion reference (e.g., `AYUSH-INT-20260830-...`).
3. **Student Verifiable Digital Portfolio:**  
   Open `http://localhost:3000/dashboard/student/portfolio`.  
   Observe the verified internship completion record integrated seamlessly into the public digital portfolio.

### Scenario 4: Phase P — External Integrations Hub (LMS, Certification, ERP)
1. **Navigate to Integrations Hub:**  
   Open `http://localhost:3000/dashboard/institution/integrations`.
2. **Connect Providers:**  
   - Connect **SWAYAM / NPTEL AYUSH Learning Platform** (LMS).
   - Connect **AYUSH Sector Skill Council (ASSC)** (Certification Provider).
   - Connect **AIIA Student Information System (SIS/ERP)** (Institutional Database).
3. **Trigger Synchronization:**  
   Click **"Sync Now"** on any connected provider.  
   - Observe deterministic SHA-256 payload hashing (`computePayloadHash`).
   - Click **"Audit Runs"** to view sync logs with exact records processed, created, updated, and unchanged.

### Scenario 5: Phase Q — Ministry of Ayush & Policymaker National Intelligence
1. **Navigate to National Policymaker Analytics:**  
   Open `http://localhost:3000/dashboard/admin/analytics`.
2. **Review System-Wide Intelligence:**  
   - **Executive KPIs**: Total Students, Verified Skill Coverage %, Internship Completion %, Placement Conversion %.
   - **National Skill Demand vs Supply Table**: Mathematical gap calculations and 4-tier supply classifications (`Strong Supply`, `Moderate Supply`, `Skill Shortage`, `Severe Gap`).
   - **Institutional Performance Benchmarking Table**: Cross-institution comparisons on verified skills, assessments, internships, and faculty collaborations.
3. **Download Sanitized Non-PII CSV Report:**  
   Click **"Export Sanitized CSV"** $\to$ Downloads complete national policymaker CSV with zero PII exposure.

---

## 3. Core Architectural Guarantees
- **Zero Hallucination Matching:** Role-skill fit is computed via deterministic set theory and mathematical weighting.
- **Strict Privacy & RLS Multi-Tenancy:** Institutions and students are isolated by PostgreSQL Row Level Security.
- **AI Advisory Boundary:** AI serves as conversational mock interviewer and resume extractor; AI has zero authority over student grades, verified skill records, internship completions, or policymaker analytics.
