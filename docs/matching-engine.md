# AYUSH SkillBridge — Deterministic Matching & Eligibility Engine
## SIH26044 — Phase 5.1 Hardened Explainable Matching Specification

---

## 1. Multi-Dimensional Weighted Matching Architecture

Candidate-opportunity matching is governed by a **centralized, deterministic scoring configuration** (`MATCH_DIMENSIONS`). No non-deterministic LLM scoring, probabilistic hallucinations, or opaque algorithms are used.

### Central Matching Dimension Configuration:
- **Skill Compatibility ($W_{skill}$)**: 40% (Active)
- **Verified Evidence Index ($W_{evidence}$)**: 25% (Active)
- **Assessment Benchmarking ($W_{assessment}$)**: 10% (Active)
- **Project Relevance ($W_{project}$)**: 15% (Configured / Future Inactive)
- **AI Interview Score ($W_{interview}$)**: 10% (Configured / Future Inactive)

---

## 2. Match Score vs Framework Coverage (Point 13)

To prevent misleading UI displays (e.g. showing "100% matched" when 25% of the framework is unevaluated), the engine distinguishes between:
1. **`match_score`**: Percentage earned across currently evaluated dimensions (normalized to 100%).
2. **`match_coverage`**: Percentage of the full framework that has been evaluated ($75\%$ in Phase 5.1).

$$\text{Available Base Weight} = W_{skill} + W_{evidence} + W_{assessment} = 40 + 25 + 10 = 75$$
$$\text{Framework Coverage} = \frac{75}{100} = 75\%$$

### Normalized Active Weights:
- **Skill Compatibility**: $\frac{40}{75} \approx 53.333\%$
- **Verified Evidence Index**: $\frac{25}{75} \approx 33.333\%$
- **Assessment Benchmarking**: $\frac{10}{75} \approx 13.334\%$

$$\text{Match Score} = \text{round}\left( \text{SkillMatch} \times 0.5333 + \text{EvidenceScore} \times 0.3333 + \text{AssessmentScore} \times 0.1334 \right)$$

---

## 3. Evidence Scoring & Mandatory Evidence Verification Gate (Point 15 & 16)

### 3.1 Strict Evidence Qualification
Only evidence records with `verification_status = 'verified'` are counted. `pending` and `rejected` evidence records are strictly ignored.
- $0 \text{ verified proofs} = 0\%$
- $1 \text{ verified proof} = 60\%$
- $2 \text{ verified proofs} = 80\%$
- $3+ \text{ verified proofs} = 100\%$

### 3.2 Mandatory Skill Evidence Gate (Point 16)
Every mandatory skill on an opportunity must satisfy two criteria simultaneously:
1. `skill_met === true`: Student level $\ge$ Required level.
2. `evidence_verified === true`: At least 1 qualifying verified evidence record for that specific skill.

> **Invariant**: High aggregate evidence scores or verified evidence on other skills cannot compensate for missing evidence on a mandatory skill.

---

## 4. Controlled Application Readiness Reason Identifiers (Point 17)

Application Readiness evaluates to `true` ONLY if:
1. `eligibility.eligible === true`
2. All mandatory skills meet required levels
3. All mandatory skills have verified evidence
4. Opportunity has a valid application route (email or URL)

If readiness fails, one or more controlled blocker codes are returned:
- `MISSING_MANDATORY_SKILL`: A required mandatory skill is absent from the candidate profile.
- `INSUFFICIENT_SKILL_LEVEL`: Demonstrated skill level is below the required minimum proficiency.
- `MISSING_VERIFIED_EVIDENCE`: Mandatory skill has proficiency but lacks a verified proof.
- `INELIGIBLE`: Academic criteria (CGPA, degree, batch, or profile verification) failed.
- `NO_APPLICATION_ROUTE`: Opportunity lacks a valid recruiter application email or URL.

---

## 5. Authoritative Eligibility Data Source (Point 18 & 19)

Eligibility evaluation is decoupled from client inputs:
- Data is loaded from the authoritative `student_academic_profiles` table (degrees, CGPA, graduation year, verification status).
- Server actions construct `StudentEligibilityProfile` strictly from database records.
- Client-supplied metadata overrides are rejected.

---

## 6. Deterministic Candidate Ranking Priority & Tie-Breaker (Point 19)

Candidate ranking in recruiter discovery uses a strict multi-tier priority:
1. **`eligibility_passed`** (`true` first)
2. **`mandatory_skills_met`** (`true` first)
3. **`application_readiness`** (`true` first)
4. **`match_score`** (Descending)
5. **`verified_evidence_score`** (Descending)
6. **Deterministic Tie-Breaker**: `student_id` (Ascending)
