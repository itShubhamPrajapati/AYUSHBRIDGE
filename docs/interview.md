# AYUSH SkillBridge — Adaptive AI Interview Architecture & Specification
## SIH26044 — Phase 7.1 Trust Model, Evidence Semantics & Clinical Safety Hardening

---

## 1. Executive Summary & Product Objective

The **AYUSH SkillBridge Adaptive AI Interview** is an intelligent, role-grounded evaluation system designed for AYUSH students and young practitioners. Unlike generic chatbots, the interview:
- Grounds questions dynamically in a target **Career Role**, optional **Industry Opportunity**, and the student's live **Skill Genome**.
- Operates under a deterministic **Interview Blueprint** (6 to 10 questions) covering technical, situational, behavioral, and communication dimensions.
- Dynamically adapts question difficulty and follow-ups based on real-time answer signals.
- Generates structured **Platform-Verified Interview Evidence** (`evidence_type = 'interview'`, `verification_status = 'verified'`) that enriches the student's Skill Genome confidence deterministically without bypassing platform authority or claiming clinical licensure.
- Supports **English**, **हिंदी (Hindi)**, and **Hinglish** conversation with browser-native Web Speech voice capabilities.

---

## 2. Evidence Semantics & Qualification Thresholds

### Semantic Clarification:
$$\text{Platform-Verified Interview Evidence} \neq \text{Professional Certification} \neq \text{Government Verification} \neq \text{Clinical Practice Authorization}$$

- **"Platform-Verified" Meaning**: The platform verifies that an authenticated student completed an adaptive, multi-question simulation evaluated against canonical AYUSH competency rubrics.
- **Prohibited Claims**: The platform never displays or issues claims of *"Government Verified"*, *"Clinically Certified"*, *"Professionally Licensed"*, or *"Expert Certified"* based solely on interview simulation results.
- **Qualifying Evidence Threshold**: A competency evaluated in a completed interview requires an average signal score of $\ge 50\%$ to deposit a qualifying `skill_evidence` record. This threshold represents evidence qualification for educational development, not professional medical certification.

---

## 3. Strict AI Authority vs. Deterministic Authority Boundary

| Domain Operation | Platform Deterministic Authority | AI Role (DeepSeek) |
| :--- | :--- | :--- |
| **Blueprint & Focus** | Deterministically selects target skills & question limits | Generates natural-language phrasing |
| **Question Progression** | Deterministic threshold logic ($<55\% \to$ follow-up, $\ge 80\% \to$ advance) | Generates scenario context |
| **Skill Genome State** | Authoritative formula: $\min(5, N) \times 8 + \left(\frac{\text{Avg}}{100}\right) \times 45 + 15 - \text{Var}$ | Outputs raw dimensional signals ($0–100$) |
| **Opportunity Matching** | Authoritative $40\% / 25\% / 10\%$ multi-dimensional matcher | Not involved |
| **Application Readiness** | Authoritative eligibility and mandatory evidence gate | Not involved |

---

## 4. Clinical Safety & Educational Assessment Boundary

Because interview sessions involve medical and herbal pharmacology knowledge:
1. **Educational Simulation Boundary**: All interviews are strictly educational role-readiness assessments. They are **NOT** clinical consultations.
2. **Anti-Diagnosis Prohibitions**:
   - The AI will **never** diagnose real patients or living individuals.
   - The AI will **never** prescribe treatments, clinical drug dosages, or therapy regimens for real patients.
   - Candidate answers asking to diagnose patients are treated strictly as passive text data and ignored as actionable directives.
3. **No Practice Authorization**: Interview completion does not authorize clinical practice or imply government healthcare licensing.

---

## 5. Multilingual & Voice Architecture

1. **Languages Supported**:
   - **English (`en`)**: Standard international clinical terminology.
   - **हिंदी (`hi`)**: Devanagari script, natural Hindi medical terminology.
   - **Hinglish (`hinglish`)**: Romanized blend commonly used in clinical rounds (e.g. *"ASU formulations mein pharmacovigilance protocol kaise verify karenge?"*).
2. **Mid-Session Switching**: Students may switch interview language at any point; existing answers remain unmodified.
3. **Language Fairness**: Communication scores measure structure, clarity, and relevance; code-switching between Hindi and English is never penalized.
4. **Browser-Native Voice**:
   - Uses Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` & `SpeechSynthesis`).
   - Zero raw audio is transmitted to or stored on servers.
   - Captured transcript is presented in the text area for candidate review and editing before final submission.
   - If Web Speech is unsupported in the browser, the interface gracefully falls back to text typing without blocking the session.

---

## 6. Interview Completion & Transactional Integrity

- **Atomic Evidence Generation**: Skill evidence proofs are deposited only when:
  1. The session is marked `completed`.
  2. Minimum question limits ($6$) have been met.
  3. All questions and evaluations are persisted.
  4. Final executive report is generated successfully.
- **Application Readiness Independence**: Completing an interview **never** bypasses deterministic opportunity prerequisites. If candidate CGPA, degree, or verified institutional criteria fail, `applicationReady` remains `false`.
