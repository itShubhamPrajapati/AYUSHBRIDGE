# AYUSH SkillBridge — Entity Relationship Diagram (ERD)

> **SIH26044 Phase 2:** *PostgreSQL Schema & Relationship Map*

```mermaid
erDiagram
    INSTITUTIONS ||--o{ DEPARTMENTS : "has"
    INSTITUTIONS ||--o{ PROFILES : "enrolls / employs"
    DEPARTMENTS ||--o{ PROFILES : "assigns"

    PROFILES ||--o{ STUDENT_SKILLS : "possesses"
    PROFILES ||--o{ SKILL_EVIDENCE : "submits"

    SKILL_CATEGORIES ||--o{ SKILLS : "classifies"
    SKILLS ||--o{ STUDENT_SKILLS : "evaluated in"
    SKILLS ||--o{ SKILL_EVIDENCE : "evidenced by"
    SKILLS ||--o{ ROLE_SKILLS : "required by"

    CAREER_ROLES ||--o{ ROLE_SKILLS : "specifies"

    INSTITUTIONS {
        uuid id PK
        text name
        text short_name
        institution_type type
        text location
        text website_url
        boolean is_verified
        timestamptz created_at
        timestamptz updated_at
    }

    DEPARTMENTS {
        uuid id PK
        uuid institution_id FK
        text name
        text code
        timestamptz created_at
        timestamptz updated_at
    }

    PROFILES {
        uuid id PK
        uuid auth_user_id UK
        app_role role
        text full_name
        text avatar_url
        text phone
        text bio
        uuid institution_id FK
        uuid department_id FK
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    SKILL_CATEGORIES {
        uuid id PK
        text name UK
        text slug UK
        text description
        timestamptz created_at
        timestamptz updated_at
    }

    SKILLS {
        uuid id PK
        uuid category_id FK
        text name UK
        text slug UK
        text description
        skill_type skill_type
        jsonb aliases
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    CAREER_ROLES {
        uuid id PK
        text name UK
        text slug UK
        text description
        text domain
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ROLE_SKILLS {
        uuid id PK
        uuid role_id FK
        uuid skill_id FK
        int importance
        boolean is_mandatory
        skill_level minimum_level
        timestamptz created_at
    }

    STUDENT_SKILLS {
        uuid id PK
        uuid student_id FK
        uuid skill_id FK
        skill_level level
        int confidence_score
        int freshness_score
        int industry_relevance_score
        boolean self_declared
        timestamptz created_at
        timestamptz updated_at
    }

    SKILL_EVIDENCE {
        uuid id PK
        uuid student_id FK
        uuid skill_id FK
        evidence_type evidence_type
        text title
        text description
        text source_reference
        verification_status verification_status
        int confidence_score
        timestamptz evidence_date
        jsonb metadata
        timestamptz created_at
        timestamptz updated_at
    }
```
