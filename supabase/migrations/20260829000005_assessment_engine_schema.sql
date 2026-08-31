-- ==============================================================================
-- AYUSH SkillBridge - Phase 4 Migration 005: Assessment Engine & Skill Snapshots
-- SIH26044: Deterministic Assessment Lifecycle, Evidence Generation & Skill Genome
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. ENUMS
-- ------------------------------------------------------------------------------

CREATE TYPE assessment_type AS ENUM (
  'technical',
  'soft_skill',
  'aptitude',
  'domain'
);

CREATE TYPE question_type AS ENUM (
  'single_choice',
  'multiple_choice',
  'scenario'
);

CREATE TYPE question_difficulty AS ENUM (
  'beginner',
  'intermediate',
  'advanced'
);

CREATE TYPE attempt_status AS ENUM (
  'in_progress',
  'submitted',
  'expired'
);

-- ------------------------------------------------------------------------------
-- 2. ASSESSMENTS TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  assessment_type assessment_type NOT NULL DEFAULT 'domain',
  career_role_id UUID REFERENCES career_roles(id) ON DELETE SET NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_assessment_title_non_empty CHECK (LENGTH(TRIM(title)) > 0),
  CONSTRAINT chk_assessment_duration_positive CHECK (duration_minutes > 0)
);

-- ------------------------------------------------------------------------------
-- 3. ASSESSMENT QUESTIONS TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_type question_type NOT NULL DEFAULT 'single_choice',
  question_text TEXT NOT NULL,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE RESTRICT,
  difficulty question_difficulty NOT NULL DEFAULT 'intermediate',
  points INTEGER NOT NULL DEFAULT 10,
  sequence INTEGER NOT NULL DEFAULT 1,
  options JSONB NOT NULL DEFAULT '[]'::JSONB,
  correct_answer JSONB NOT NULL DEFAULT '{}'::JSONB,
  explanation TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_question_text_non_empty CHECK (LENGTH(TRIM(question_text)) > 0),
  CONSTRAINT chk_question_points_positive CHECK (points > 0)
);

-- ------------------------------------------------------------------------------
-- 4. ASSESSMENT ATTEMPTS TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status attempt_status NOT NULL DEFAULT 'in_progress',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 0,
  percentage NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_attempt_score_range CHECK (score >= 0),
  CONSTRAINT chk_attempt_max_score_range CHECK (max_score >= 0),
  CONSTRAINT chk_attempt_percentage_range CHECK (percentage >= 0.00 AND percentage <= 100.00)
);

-- ------------------------------------------------------------------------------
-- 5. ASSESSMENT ANSWERS TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  answer_value JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_correct BOOLEAN,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_attempt_question UNIQUE (attempt_id, question_id),
  CONSTRAINT chk_points_awarded_non_negative CHECK (points_awarded >= 0)
);

-- ------------------------------------------------------------------------------
-- 6. SKILL SNAPSHOTS TABLE (HISTORICAL STATE OVER TIME)
-- ------------------------------------------------------------------------------

CREATE TABLE skill_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  level skill_level NOT NULL DEFAULT 'beginner',
  score INTEGER NOT NULL DEFAULT 0,
  confidence_score INTEGER NOT NULL DEFAULT 0,
  freshness_score INTEGER NOT NULL DEFAULT 100,
  source TEXT NOT NULL DEFAULT 'assessment',
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_snapshot_score_range CHECK (score >= 0 AND score <= 100),
  CONSTRAINT chk_snapshot_confidence_range CHECK (confidence_score >= 0 AND confidence_score <= 100),
  CONSTRAINT chk_snapshot_freshness_range CHECK (freshness_score >= 0 AND freshness_score <= 100)
);

-- ------------------------------------------------------------------------------
-- 7. INDEXES
-- ------------------------------------------------------------------------------

CREATE INDEX idx_assessments_career_role_id ON assessments(career_role_id);
CREATE INDEX idx_assessments_is_active ON assessments(is_active);
CREATE INDEX idx_assessments_type ON assessments(assessment_type);

CREATE INDEX idx_assessment_questions_assessment_id ON assessment_questions(assessment_id);
CREATE INDEX idx_assessment_questions_skill_id ON assessment_questions(skill_id);
CREATE INDEX idx_assessment_questions_sequence ON assessment_questions(assessment_id, sequence);

CREATE INDEX idx_assessment_attempts_student_id ON assessment_attempts(student_id);
CREATE INDEX idx_assessment_attempts_assessment_id ON assessment_attempts(assessment_id);
CREATE INDEX idx_assessment_attempts_status ON assessment_attempts(status);
CREATE INDEX idx_assessment_attempts_student_status ON assessment_attempts(student_id, status);

CREATE INDEX idx_assessment_answers_attempt_id ON assessment_answers(attempt_id);
CREATE INDEX idx_assessment_answers_question_id ON assessment_answers(question_id);

CREATE INDEX idx_skill_snapshots_student_id ON skill_snapshots(student_id);
CREATE INDEX idx_skill_snapshots_skill_id ON skill_snapshots(skill_id);
CREATE INDEX idx_skill_snapshots_captured_at ON skill_snapshots(captured_at DESC);

-- ------------------------------------------------------------------------------
-- 8. TIMESTAMPS TRIGGERS
-- ------------------------------------------------------------------------------

CREATE TRIGGER trg_assessments_updated_at
  BEFORE UPDATE ON assessments
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_assessment_questions_updated_at
  BEFORE UPDATE ON assessment_questions
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_assessment_attempts_updated_at
  BEFORE UPDATE ON assessment_attempts
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ------------------------------------------------------------------------------
-- 9. ROW-LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_snapshots ENABLE ROW LEVEL SECURITY;

-- Assessments: Authenticated users can read active assessments
CREATE POLICY "assessments_read_active"
  ON assessments FOR SELECT
  TO authenticated
  USING (is_active = TRUE);

-- Questions: Authenticated users can read active questions belonging to active assessments
CREATE POLICY "assessment_questions_read_active"
  ON assessment_questions FOR SELECT
  TO authenticated
  USING (
    is_active = TRUE AND
    EXISTS (
      SELECT 1 FROM assessments a
      WHERE a.id = assessment_questions.assessment_id AND a.is_active = TRUE
    )
  );

-- Attempts: Students can read their own attempts
CREATE POLICY "assessment_attempts_select_own"
  ON assessment_attempts FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM profiles WHERE auth_user_id = auth.uid()
    )
  );

-- Attempts: Students can insert their own attempts
CREATE POLICY "assessment_attempts_insert_own"
  ON assessment_attempts FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (
      SELECT id FROM profiles WHERE auth_user_id = auth.uid()
    )
  );

-- Attempts: Students can update only their own in-progress attempts
CREATE POLICY "assessment_attempts_update_own_in_progress"
  ON assessment_attempts FOR UPDATE
  TO authenticated
  USING (
    status = 'in_progress' AND
    student_id IN (
      SELECT id FROM profiles WHERE auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    student_id IN (
      SELECT id FROM profiles WHERE auth_user_id = auth.uid()
    )
  );

-- Answers: Students can read answers belonging to their own attempts
CREATE POLICY "assessment_answers_select_own"
  ON assessment_answers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM assessment_attempts a
      JOIN profiles p ON p.id = a.student_id
      WHERE a.id = assessment_answers.attempt_id AND p.auth_user_id = auth.uid()
    )
  );

-- Answers: Students can insert answers for their own in-progress attempts
CREATE POLICY "assessment_answers_insert_own"
  ON assessment_answers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM assessment_attempts a
      JOIN profiles p ON p.id = a.student_id
      WHERE a.id = assessment_answers.attempt_id AND a.status = 'in_progress' AND p.auth_user_id = auth.uid()
    )
  );

-- Answers: Students can update answers for their own in-progress attempts
CREATE POLICY "assessment_answers_update_own"
  ON assessment_answers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM assessment_attempts a
      JOIN profiles p ON p.id = a.student_id
      WHERE a.id = assessment_answers.attempt_id AND a.status = 'in_progress' AND p.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM assessment_attempts a
      JOIN profiles p ON p.id = a.student_id
      WHERE a.id = assessment_answers.attempt_id AND a.status = 'in_progress' AND p.auth_user_id = auth.uid()
    )
  );

-- Snapshots: Students can read their own historical skill snapshots
CREATE POLICY "skill_snapshots_select_own"
  ON skill_snapshots FOR SELECT
  TO authenticated
  USING (
    student_id IN (
      SELECT id FROM profiles WHERE auth_user_id = auth.uid()
    )
  );

-- Snapshots: System / Service role writes snapshots (or user on their own profile)
CREATE POLICY "skill_snapshots_insert_own"
  ON skill_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (
      SELECT id FROM profiles WHERE auth_user_id = auth.uid()
    )
  );
