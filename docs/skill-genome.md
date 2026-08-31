# AYUSH SkillBridge — Skill Genome & Competency Intelligence
## SIH26044 — Phase 4 Deterministic Skill Mathematics

---

## 1. Overview

The **Skill Genome** is AYUSH SkillBridge's persistent, evidence-backed competency matrix. Rather than static self-declared checkboxes, every competency in the Skill Genome is mathematically derived from:
- **Demonstrated Performance (Score & Level)**
- **Empirical Confidence (Volume & Consistency of Evidence)**
- **Time-Decayed Freshness (Recency of Verification)**

```mermaid
graph TD
    Assessment[Assessment Attempt] -->|Server Scoring| Evidence[skill_evidence: Verified]
    Evidence -->|Level Calculation| Level[Skill Level: Beginner to Expert]
    Evidence -->|Confidence Formula| Confidence[Confidence Score: 0-100%]
    Evidence -->|Time Decay| Freshness[Freshness Score: 40-100%]
    Level & Confidence & Freshness --> StudentSkill[student_skills State]
    StudentSkill --> Snapshots[skill_snapshots: Audit Trail]
    StudentSkill --> GapEngine[Career-Role Gap Analysis Engine]
```

---

## 2. Mathematical Models & Thresholds

### 2.1 Skill Level Mapping
Calculated from the aggregated score earned on questions mapped to that canonical `skill_id`:

$$\text{Level}(S) = \begin{cases} 
\text{beginner} & 0 \le S \le 39 \\
\text{intermediate} & 40 \le S \le 64 \\
\text{advanced} & 65 \le S \le 84 \\
\text{expert} & 85 \le S \le 100 
\end{cases}$$

### 2.2 Skill Confidence Formula
Confidence evaluates how reliably the student has demonstrated a skill. It factors in:
1. **Evidence Volume ($C_V$)**: Up to 5 verified evidence items ($8 \times \min(N, 5) \le 40\text{ pts}$).
2. **Score Depth ($C_S$)**: Normalized historical average ($(\bar{S}/100) \times 45\text{ pts}$).
3. **Execution Baseline ($C_B$)**: Base credit of $15\text{ pts}$ for verified formal assessment.
4. **Consistency Penalty ($P_\sigma$)**: If standard deviation $\sigma > 20\text{ pts}$, penalty applies: $\min(15, \lfloor(\sigma - 20) \times 0.5\rfloor)$.

$$\text{Confidence} = \text{clamp}\left(10, 98, \text{round}\left(C_V + C_S + C_B - P_\sigma\right)\right)$$

### 2.3 Freshness Decay Formula
Competency freshness decays deterministically over time based on days elapsed since the most recent verified evidence record:

$$\text{Freshness}(\Delta t) = \begin{cases}
100\% & \Delta t \le 30\text{ days} \\
90\% & 31 \le \Delta t \le 90\text{ days} \\
75\% & 91 \le \Delta t \le 180\text{ days} \\
60\% & 181 \le \Delta t \le 365\text{ days} \\
40\% & \Delta t > 365\text{ days}
\end{cases}$$

---

## 3. Career-Role Competency Gap Resolution

The Gap Engine compares a student's `student_skills` against target `career_roles` requirements defined in `role_skills`:

$$\text{Status} = \begin{cases}
\mathbf{met} & \text{Student Rank} \ge \text{Target Rank} \land \text{Confidence} \ge 50\% \\
\mathbf{partial} & \text{Competency present, but Rank} < \text{Target Rank} \lor \text{Confidence} < 50\% \\
\mathbf{missing} & \text{Competency not yet demonstrated in platform}
\end{cases}$$
