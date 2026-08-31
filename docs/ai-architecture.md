# AYUSH SkillBridge — AI Career Intelligence Architecture
## SIH26044 — Phase 6.2 Multi-Provider AI Architecture & Gemini Fallback

---

## 1. Executive Architecture & Multi-Provider Model

AYUSH SkillBridge implements a modular **Multi-Provider AI Architecture** supporting **DeepSeek** and **Google Gemini** behind a unified `AIProvider` interface.

Business features (Resume Extraction, JD Analysis, Career Advisor, Match Explanation) remain completely provider-agnostic, interacting only through the centralized `executeAIAnalysis()` orchestrator.

```
                  ┌────────────────────────────────────────┐
                  │   Business Agents (Resume/JD/Career)   │
                  └──────────────────┬─────────────────────┘
                                     │
                                     ▼
                  ┌────────────────────────────────────────┐
                  │           AI Client Layer              │
                  │   - Global AI Enablement Guard         │
                  │   - Per-User Daily Rate Limiting       │
                  │   - Provider-Isolated Cache Lookup     │
                  │   - Bounded Failover (DeepSeek->Gemini)│
                  └──────────────────┬─────────────────────┘
                                     │
                                     ▼
                  ┌────────────────────────────────────────┐
                  │         AIProvider Abstraction         │
                  └─────────┬────────────────────┬─────────┘
                            │                    │
                            ▼                    ▼
             ┌─────────────────────────┐  ┌─────────────────────────┐
             │    DeepSeekProvider     │  │     GeminiProvider      │
             │ - /chat/completions     │  │ - Official @google/genai│
             │ - deepseek-v4-flash     │  │ - gemini-3.7-flash      │
             │ - JSON mode             │  │ - application/json mode │
             │ - 25s-35s timeout       │  │ - 25s-35s timeout       │
             └─────────────┬───────────┘  └───────────┬─────────────┘
                           │                          │
                           └────────────┬─────────────┘
                                        │
                                        ▼
                  ┌────────────────────────────────────────┐
                  │          Zod Schema Validation         │
                  │  (Strict Type Safety & Error Wrapping) │
                  └──────────────────┬─────────────────────┘
                                     │
                                     ▼
                  ┌────────────────────────────────────────┐
                  │      Persistent Audit & DB Cache       │
                  │        (ai_analysis_results)           │
                  └────────────────────────────────────────┘
```

---

## 2. Provider Selection Modes & Failover Order

Configured via `AI_PROVIDER` server environment variable:

| Mode (`AI_PROVIDER`) | Behavior |
| :--- | :--- |
| `deepseek` | Routes strictly to DeepSeek provider. No fallback. |
| `gemini` | Routes strictly to Google Gemini provider (`@google/genai`). No fallback. |
| `auto` (Default) | Primary: **DeepSeek**. On transient failure or 402/401/429/503/timeout, automatically fails over to **Gemini**. |

### Failover Rules:
1. **Eligible Failover Triggers**: DeepSeek insufficient balance (HTTP 402), missing/invalid credentials (HTTP 401/403), rate limits (HTTP 429), timeouts (`AI_TIMEOUT`), and provider outages (`AI_UNAVAILABLE` / 5xx).
2. **Ineligible (No Fallback)**: Client validation errors (`AI_INPUT_TOO_LARGE`) immediately throw without burning secondary tokens.
3. **Bounded Failover**: Maximum **one failover** per AI request. No infinite loops.
4. **Cost Control**: Providers are called sequentially, never concurrently.

---

## 3. Model Configuration & Deprecation Invariants

- **DeepSeek Default**: `deepseek-v4-flash` (Supported: `deepseek-v4-flash`, `deepseek-v4-pro`; Deprecated: `deepseek-chat`, `deepseek-reasoner`).
- **Gemini Default**: `gemini-3.7-flash` (Supported: `gemini-3.7-flash`, `gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.0-flash`, `gemini-1.5-flash`).
- **Global Toggle**: `AI_ENABLED=true` / `false`.

### Feature Quotas, Temperatures & Prompt Versioning:

| Feature | Prompt Version | Temperature | Max Output Tokens | Daily Limit | Timeout |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Resume Analysis** | `resume_extractor_v1` | `0.1` | 1,500 | 5 / day | 35s |
| **JD Analysis** | `jd_extractor_v1` | `0.1` | 1,500 | 10 / day | 30s |
| **Career Advisor** | `career_advisor_v1` | `0.3` | 2,000 | 10 / day | 30s |
| **Match Explanation** | `match_explainer_v1` | `0.2` | 1,000 | 20 / day | 25s |

---

## 4. Deterministic vs. AI Authority Boundary

AI is an advisory, extraction, and synthesis tool — **NEVER** an authority on verified truth.

| Domain Operation | Deterministic Authority (Database & Rules) | AI Role (DeepSeek / Gemini) |
| :--- | :--- | :--- |
| **Skill Assessment Scoring** | Authoritative calculation via objective keys and rubrics | Not involved |
| **Skill Genome State** | Authoritative calculation based on verified evidence proofs | Suggested skills become **Self-Declared** only |
| **Opportunity Matching** | Authoritative multi-dimensional weighted formula ($40\% / 25\% / 10\%$) | Synthesizes narrative explanation |
| **Eligibility Verification** | Authoritative rule-based check on academic profile (CGPA, degree) | Suggests degree prerequisites for recruiters |
| **Application Readiness** | Authoritative invariant check on mandatory skills and verified evidence | Not involved |

---

## 5. Cost Control & Provider Cache Isolation

1. **Explicit User Triggers Only**: Zero AI invocations on passive page loads.
2. **Provider-Isolated Hash Caching**:
   $$\text{Hash} = \text{SHA256}(\text{Feature} + \text{Provider} + \text{Model} + \text{PromptVersion} + \text{NormalizedInput})$$
   DeepSeek and Gemini cache keys are isolated, preventing cross-provider collisions.
3. **Daily Rate Limiting**: Strict per-user daily quotas enforced in `ai_analysis_results`.
4. **Single-Attempt Retry**: Providers retry transient network errors at most once.

