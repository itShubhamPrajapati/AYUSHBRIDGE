export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole =
  | 'student'
  | 'industry'
  | 'faculty'
  | 'institution'
  | 'admin';

export type SkillType =
  | 'core_domain'
  | 'clinical'
  | 'technical'
  | 'research'
  | 'soft_skill'
  | 'regulatory';

export type SkillLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'expert';

export type EvidenceType =
  | 'assessment'
  | 'project'
  | 'certificate'
  | 'challenge'
  | 'interview'
  | 'mentor';

export type VerificationStatus =
  | 'pending'
  | 'verified'
  | 'rejected';

export type InstitutionType =
  | 'ayurveda_college'
  | 'yoga_institute'
  | 'unani_college'
  | 'siddha_college'
  | 'homoeopathy_college'
  | 'university'
  | 'research_center';

export type AssessmentType =
  | 'technical'
  | 'soft_skill'
  | 'aptitude'
  | 'domain';

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'scenario';

export type QuestionDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type AttemptStatus =
  | 'in_progress'
  | 'submitted'
  | 'expired';

export type OpportunityType =
  | 'internship'
  | 'apprenticeship'
  | 'entry_level_job'
  | 'project'
  | 'mentorship'
  | 'workshop';

export type OpportunityStatus =
  | 'draft'
  | 'published'
  | 'closed'
  | 'archived';

export type WorkMode =
  | 'remote'
  | 'on_site'
  | 'hybrid';

export type InterviewMode =
  | 'text'
  | 'voice';

export type InterviewLanguage =
  | 'en'
  | 'hi'
  | 'hinglish';

export type InterviewStatus =
  | 'created'
  | 'in_progress'
  | 'completed'
  | 'expired'
  | 'cancelled'
  | 'failed';

export type InterviewQuestionCategory =
  | 'technical'
  | 'behavioral'
  | 'situational'
  | 'communication';

export type InterviewQuestionDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type InterviewQuestionType =
  | 'primary'
  | 'follow_up'
  | 'clarification';

export type InterviewAnswerSource =
  | 'text'
  | 'voice_transcript';

export interface Database {
  public: {
    Tables: {
      institutions: {
        Row: {
          id: string;
          name: string;
          short_name: string | null;
          type: InstitutionType;
          location: string;
          website_url: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          short_name?: string | null;
          type?: InstitutionType;
          location: string;
          website_url?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          short_name?: string | null;
          type?: InstitutionType;
          location?: string;
          website_url?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      departments: {
        Row: {
          id: string;
          institution_id: string;
          name: string;
          code: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          institution_id: string;
          name: string;
          code: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          institution_id?: string;
          name?: string;
          code?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          auth_user_id: string;
          role: AppRole;
          full_name: string;
          avatar_url: string | null;
          phone: string | null;
          bio: string | null;
          institution_id: string | null;
          department_id: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id: string;
          role?: AppRole;
          full_name: string;
          avatar_url?: string | null;
          phone?: string | null;
          bio?: string | null;
          institution_id?: string | null;
          department_id?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          auth_user_id?: string;
          role?: AppRole;
          full_name?: string;
          avatar_url?: string | null;
          phone?: string | null;
          bio?: string | null;
          institution_id?: string | null;
          department_id?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      skill_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      skills: {
        Row: {
          id: string;
          category_id: string;
          name: string;
          slug: string;
          description: string | null;
          skill_type: SkillType;
          aliases: Json;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          name: string;
          slug: string;
          description?: string | null;
          skill_type?: SkillType;
          aliases?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          skill_type?: SkillType;
          aliases?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      career_roles: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          domain: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          domain?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          domain?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      role_skills: {
        Row: {
          id: string;
          role_id: string;
          skill_id: string;
          importance: number;
          is_mandatory: boolean;
          minimum_level: SkillLevel;
          created_at: string;
        };
        Insert: {
          id?: string;
          role_id: string;
          skill_id: string;
          importance?: number;
          is_mandatory?: boolean;
          minimum_level?: SkillLevel;
          created_at?: string;
        };
        Update: {
          id?: string;
          role_id?: string;
          skill_id?: string;
          importance?: number;
          is_mandatory?: boolean;
          minimum_level?: SkillLevel;
          created_at?: string;
        };
      };
      student_skills: {
        Row: {
          id: string;
          student_id: string;
          skill_id: string;
          level: SkillLevel;
          confidence_score: number;
          freshness_score: number;
          industry_relevance_score: number;
          self_declared: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          skill_id: string;
          level?: SkillLevel;
          confidence_score?: number;
          freshness_score?: number;
          industry_relevance_score?: number;
          self_declared?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          skill_id?: string;
          level?: SkillLevel;
          confidence_score?: number;
          freshness_score?: number;
          industry_relevance_score?: number;
          self_declared?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      skill_evidence: {
        Row: {
          id: string;
          student_id: string;
          skill_id: string;
          evidence_type: EvidenceType;
          title: string;
          description: string | null;
          source_reference: string | null;
          verification_status: VerificationStatus;
          confidence_score: number;
          evidence_date: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          skill_id: string;
          evidence_type: EvidenceType;
          title: string;
          description?: string | null;
          source_reference?: string | null;
          verification_status?: VerificationStatus;
          confidence_score?: number;
          evidence_date?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          skill_id?: string;
          evidence_type?: EvidenceType;
          title?: string;
          description?: string | null;
          source_reference?: string | null;
          verification_status?: VerificationStatus;
          confidence_score?: number;
          evidence_date?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessments: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          assessment_type: AssessmentType;
          career_role_id: string | null;
          duration_minutes: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          assessment_type?: AssessmentType;
          career_role_id?: string | null;
          duration_minutes?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          assessment_type?: AssessmentType;
          career_role_id?: string | null;
          duration_minutes?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessment_questions: {
        Row: {
          id: string;
          assessment_id: string;
          question_type: QuestionType;
          question_text: string;
          skill_id: string;
          difficulty: QuestionDifficulty;
          points: number;
          sequence: number;
          options: Json;
          correct_answer: Json;
          explanation: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          question_type?: QuestionType;
          question_text: string;
          skill_id: string;
          difficulty?: QuestionDifficulty;
          points?: number;
          sequence?: number;
          options?: Json;
          correct_answer?: Json;
          explanation?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          assessment_id?: string;
          question_type?: QuestionType;
          question_text?: string;
          skill_id?: string;
          difficulty?: QuestionDifficulty;
          points?: number;
          sequence?: number;
          options?: Json;
          correct_answer?: Json;
          explanation?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessment_attempts: {
        Row: {
          id: string;
          assessment_id: string;
          student_id: string;
          status: AttemptStatus;
          started_at: string;
          submitted_at: string | null;
          score: number;
          max_score: number;
          percentage: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          student_id: string;
          status?: AttemptStatus;
          started_at?: string;
          submitted_at?: string | null;
          score?: number;
          max_score?: number;
          percentage?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          assessment_id?: string;
          student_id?: string;
          status?: AttemptStatus;
          started_at?: string;
          submitted_at?: string | null;
          score?: number;
          max_score?: number;
          percentage?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessment_answers: {
        Row: {
          id: string;
          attempt_id: string;
          question_id: string;
          answer_value: Json;
          is_correct: boolean | null;
          points_awarded: number;
          answered_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          attempt_id: string;
          question_id: string;
          answer_value?: Json;
          is_correct?: boolean | null;
          points_awarded?: number;
          answered_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          attempt_id?: string;
          question_id?: string;
          answer_value?: Json;
          is_correct?: boolean | null;
          points_awarded?: number;
          answered_at?: string;
          created_at?: string;
        };
      };
      skill_snapshots: {
        Row: {
          id: string;
          student_id: string;
          skill_id: string;
          level: SkillLevel;
          score: number;
          confidence_score: number;
          freshness_score: number;
          source: string;
          captured_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          skill_id: string;
          level?: SkillLevel;
          score?: number;
          confidence_score?: number;
          freshness_score?: number;
          source?: string;
          captured_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          skill_id?: string;
          level?: SkillLevel;
          score?: number;
          confidence_score?: number;
          freshness_score?: number;
          source?: string;
          captured_at?: string;
        };
      };
      opportunities: {
        Row: {
          id: string;
          industry_profile_id: string;
          title: string;
          description: string;
          opportunity_type: OpportunityType;
          domain: string;
          location: string;
          work_mode: WorkMode;
          duration: string;
          stipend: string | null;
          application_email: string | null;
          application_url: string | null;
          deadline: string | null;
          status: OpportunityStatus;
          is_demo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          industry_profile_id: string;
          title: string;
          description: string;
          opportunity_type?: OpportunityType;
          domain: string;
          location: string;
          work_mode?: WorkMode;
          duration: string;
          stipend?: string | null;
          application_email?: string | null;
          application_url?: string | null;
          deadline?: string | null;
          status?: OpportunityStatus;
          is_demo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          industry_profile_id?: string;
          title?: string;
          description?: string;
          opportunity_type?: OpportunityType;
          domain?: string;
          location?: string;
          work_mode?: WorkMode;
          duration?: string;
          stipend?: string | null;
          application_email?: string | null;
          application_url?: string | null;
          deadline?: string | null;
          status?: OpportunityStatus;
          is_demo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      opportunity_skills: {
        Row: {
          id: string;
          opportunity_id: string;
          skill_id: string;
          importance: number;
          is_mandatory: boolean;
          minimum_level: SkillLevel;
          created_at: string;
        };
        Insert: {
          id?: string;
          opportunity_id: string;
          skill_id: string;
          importance?: number;
          is_mandatory?: boolean;
          minimum_level?: SkillLevel;
          created_at?: string;
        };
        Update: {
          id?: string;
          opportunity_id?: string;
          skill_id?: string;
          importance?: number;
          is_mandatory?: boolean;
          minimum_level?: SkillLevel;
          created_at?: string;
        };
      };
      opportunity_eligibility_rules: {
        Row: {
          id: string;
          opportunity_id: string;
          minimum_cgpa: number | null;
          allowed_degrees: Json;
          graduation_year_min: number | null;
          graduation_year_max: number | null;
          allowed_work_modes: Json;
          location_requirement: string | null;
          requires_verified_profile: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          opportunity_id: string;
          minimum_cgpa?: number | null;
          allowed_degrees?: Json;
          graduation_year_min?: number | null;
          graduation_year_max?: number | null;
          allowed_work_modes?: Json;
          location_requirement?: string | null;
          requires_verified_profile?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          opportunity_id?: string;
          minimum_cgpa?: number | null;
          allowed_degrees?: Json;
          graduation_year_min?: number | null;
          graduation_year_max?: number | null;
          allowed_work_modes?: Json;
          location_requirement?: string | null;
          requires_verified_profile?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      student_academic_profiles: {
        Row: {
          id: string;
          profile_id: string;
          degree: string;
          program: string | null;
          cgpa: number;
          graduation_year: number;
          verification_status: VerificationStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          degree: string;
          program?: string | null;
          cgpa: number;
          graduation_year: number;
          verification_status?: VerificationStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          degree?: string;
          program?: string | null;
          cgpa?: number;
          graduation_year?: number;
          verification_status?: VerificationStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      ai_analysis_results: {
        Row: {
          id: string;
          user_id: string;
          feature: string;
          provider: string;
          model: string;
          prompt_version: string;
          input_hash: string;
          status: 'success' | 'failed';
          output_json: Json | null;
          error_code: string | null;
          token_usage: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          feature: string;
          provider?: string;
          model: string;
          prompt_version: string;
          input_hash: string;
          status: 'success' | 'failed';
          output_json?: Json | null;
          error_code?: string | null;
          token_usage?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          feature?: string;
          provider?: string;
          model?: string;
          prompt_version?: string;
          input_hash?: string;
          status?: 'success' | 'failed';
          output_json?: Json | null;
          error_code?: string | null;
          token_usage?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      interviews: {
        Row: {
          id: string;
          student_id: string;
          career_role_id: string;
          opportunity_id: string | null;
          mode: InterviewMode;
          interview_language: InterviewLanguage;
          status: InterviewStatus;
          current_question_index: number;
          blueprint: Json;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          career_role_id: string;
          opportunity_id?: string | null;
          mode?: InterviewMode;
          interview_language?: InterviewLanguage;
          status?: InterviewStatus;
          current_question_index?: number;
          blueprint?: Json;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          career_role_id?: string;
          opportunity_id?: string | null;
          mode?: InterviewMode;
          interview_language?: InterviewLanguage;
          status?: InterviewStatus;
          current_question_index?: number;
          blueprint?: Json;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      interview_questions: {
        Row: {
          id: string;
          interview_id: string;
          skill_id: string;
          question_number: number;
          category: InterviewQuestionCategory;
          difficulty: InterviewQuestionDifficulty;
          question_text: string;
          question_type: InterviewQuestionType;
          purpose: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          interview_id: string;
          skill_id: string;
          question_number: number;
          category: InterviewQuestionCategory;
          difficulty: InterviewQuestionDifficulty;
          question_text: string;
          question_type: InterviewQuestionType;
          purpose?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          interview_id?: string;
          skill_id?: string;
          question_number?: number;
          category?: InterviewQuestionCategory;
          difficulty?: InterviewQuestionDifficulty;
          question_text?: string;
          question_type?: InterviewQuestionType;
          purpose?: string | null;
          created_at?: string;
        };
      };
      interview_answers: {
        Row: {
          id: string;
          question_id: string;
          interview_id: string;
          answer_text: string;
          answer_source: InterviewAnswerSource;
          duration_seconds: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          interview_id: string;
          answer_text: string;
          answer_source?: InterviewAnswerSource;
          duration_seconds?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          interview_id?: string;
          answer_text?: string;
          answer_source?: InterviewAnswerSource;
          duration_seconds?: number | null;
          created_at?: string;
        };
      };
      interview_evaluations: {
        Row: {
          id: string;
          answer_id: string;
          interview_id: string;
          question_id: string;
          relevance: number;
          correctness: number;
          reasoning: number;
          clarity: number;
          completeness: number;
          skill_signal: number;
          strengths: Json;
          gaps: Json;
          should_follow_up: boolean;
          follow_up_reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          answer_id: string;
          interview_id: string;
          question_id: string;
          relevance: number;
          correctness: number;
          reasoning: number;
          clarity: number;
          completeness: number;
          skill_signal: number;
          strengths?: Json;
          gaps?: Json;
          should_follow_up?: boolean;
          follow_up_reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          answer_id?: string;
          interview_id?: string;
          question_id?: string;
          relevance?: number;
          correctness?: number;
          reasoning?: number;
          clarity?: number;
          completeness?: number;
          skill_signal?: number;
          strengths?: Json;
          gaps?: Json;
          should_follow_up?: boolean;
          follow_up_reason?: string | null;
          created_at?: string;
        };
      };
      interview_reports: {
        Row: {
          id: string;
          interview_id: string;
          overall_score: number;
          technical_score: number;
          communication_score: number;
          reasoning_score: number;
          role_fit_score: number;
          strengths: Json;
          gaps: Json;
          recommendations: Json;
          evidence_created: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          interview_id: string;
          overall_score: number;
          technical_score: number;
          communication_score: number;
          reasoning_score: number;
          role_fit_score: number;
          strengths?: Json;
          gaps?: Json;
          recommendations?: Json;
          evidence_created?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          interview_id?: string;
          overall_score?: number;
          technical_score?: number;
          communication_score?: number;
          reasoning_score?: number;
          role_fit_score?: number;
          strengths?: Json;
          gaps?: Json;
          recommendations?: Json;
          evidence_created?: Json;
          created_at?: string;
        };
      };
    };
    Views: {
      student_assessment_questions: {
        Row: {
          id: string;
          assessment_id: string;
          question_type: QuestionType;
          question_text: string;
          skill_id: string;
          difficulty: QuestionDifficulty;
          points: number;
          sequence: number;
          options: Json;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
      };
    };
    Functions: {
      submit_assessment_attempt: {
        Args: {
          p_attempt_id: string;
        };
        Returns: Json;
      };
    };
    Enums: {
      app_role: AppRole;
      skill_type: SkillType;
      skill_level: SkillLevel;
      evidence_type: EvidenceType;
      verification_status: VerificationStatus;
      institution_type: InstitutionType;
      assessment_type: AssessmentType;
      question_type: QuestionType;
      question_difficulty: QuestionDifficulty;
      attempt_status: AttemptStatus;
      opportunity_type: OpportunityType;
      opportunity_status: OpportunityStatus;
      work_mode: WorkMode;
    };
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
