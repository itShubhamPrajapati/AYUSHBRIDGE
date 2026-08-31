import type {
  AppRole,
  SkillType,
  SkillLevel,
  EvidenceType,
  VerificationStatus,
  InstitutionType,
  AssessmentType,
  QuestionType,
  QuestionDifficulty,
  AttemptStatus,
  OpportunityType,
  OpportunityStatus,
  WorkMode,
  InterviewMode,
  InterviewLanguage,
  InterviewStatus,
  InterviewQuestionCategory,
  InterviewQuestionDifficulty,
  InterviewQuestionType,
  InterviewAnswerSource,
  Tables,
} from "./database.types";

export type {
  AppRole,
  SkillType,
  SkillLevel,
  EvidenceType,
  VerificationStatus,
  InstitutionType,
  AssessmentType,
  QuestionType,
  QuestionDifficulty,
  AttemptStatus,
  OpportunityType,
  OpportunityStatus,
  WorkMode,
  InterviewMode,
  InterviewLanguage,
  InterviewStatus,
  InterviewQuestionCategory,
  InterviewQuestionDifficulty,
  InterviewQuestionType,
  InterviewAnswerSource,
};

export type Profile = Tables<"profiles">;
export type Institution = Tables<"institutions">;
export type Department = Tables<"departments">;
export type SkillCategory = Tables<"skill_categories">;
export type Skill = Tables<"skills">;
export type CareerRole = Tables<"career_roles">;
export type RoleSkill = Tables<"role_skills">;
export type StudentSkill = Tables<"student_skills">;
export type SkillEvidence = Tables<"skill_evidence">;
export type Assessment = Tables<"assessments">;
export type AssessmentQuestion = Tables<"assessment_questions">;
export type AssessmentAttempt = Tables<"assessment_attempts">;
export type AssessmentAnswer = Tables<"assessment_answers">;
export type SkillSnapshot = Tables<"skill_snapshots">;
export type Interview = Tables<"interviews">;
export type InterviewQuestion = Tables<"interview_questions">;
export type InterviewAnswer = Tables<"interview_answers">;
export type InterviewEvaluation = Tables<"interview_evaluations">;
export type InterviewReport = Tables<"interview_reports">;

/**
 * Question Option Item
 */
export interface QuestionOption {
  id: string;
  text: string;
  points?: number;
}

/**
 * Public Assessment Question DTO (Safe for browser Client Components, omits correct_answer)
 */
export interface AssessmentQuestionPublic {
  id: string;
  assessment_id: string;
  question_type: QuestionType;
  question_text: string;
  skill_id: string;
  difficulty: QuestionDifficulty;
  points: number;
  sequence: number;
  options: QuestionOption[];
}

/**
 * Composite Skill with category metadata
 */
export interface SkillWithCategory extends Skill {
  category: SkillCategory;
}

/**
 * Career role with associated required skills
 */
export interface CareerRoleWithSkills extends CareerRole {
  role_skills: (RoleSkill & {
    skill: Skill;
  })[];
}

/**
 * Student skill with canonical skill metadata and supporting evidence items
 */
export interface StudentSkillDetail extends StudentSkill {
  skill: SkillWithCategory;
  evidence: SkillEvidence[];
}

/**
 * Assessment with Career Role association and Question Count
 */
export interface AssessmentSummary extends Assessment {
  career_role?: CareerRole | null;
  question_count: number;
  total_points: number;
  user_attempts_count?: number;
  latest_percentage?: number | null;
}

/**
 * Detailed Assessment Attempt with Answers & Question summaries
 */
export interface AssessmentAttemptDetail extends AssessmentAttempt {
  assessment: Assessment;
  answers: (AssessmentAnswer & {
    question: AssessmentQuestion;
  })[];
}

/**
 * Skill Gap Analysis Item for Career Roles
 */
export type SkillGapStatus = "met" | "partial" | "missing";

export interface SkillGapItem {
  skill: Skill;
  required_level: SkillLevel;
  required_importance: number;
  is_mandatory: boolean;
  student_level: SkillLevel | null;
  student_confidence: number;
  student_freshness: number;
  status: SkillGapStatus;
  gap_description: string;
}

/**
 * Student Full Skill Genome State
 */
export interface SkillGenomeState {
  profile: Profile;
  skills: StudentSkillDetail[];
  categories: (SkillCategory & {
    skills: StudentSkillDetail[];
    assessed_count: number;
    average_confidence: number;
  })[];
  total_assessed_skills: number;
  total_verified_evidence: number;
  strongest_category: string | null;
  recent_attempts: AssessmentAttemptDetail[];
  snapshots: SkillSnapshot[];
}

/**
 * Opportunity & Academic Entity Types
 */
export type Opportunity = Tables<'opportunities'>;
export type OpportunitySkill = Tables<'opportunity_skills'>;
export type OpportunityEligibilityRules = Tables<'opportunity_eligibility_rules'>;
export type StudentAcademicProfile = Tables<'student_academic_profiles'>;

export interface OpportunitySkillDetail extends OpportunitySkill {
  skill: Skill;
}

export interface OpportunityWithSkills extends Opportunity {
  company_name: string;
  skills: OpportunitySkillDetail[];
  eligibility_rules: OpportunityEligibilityRules | null;
}

/**
 * Deterministic Eligibility Profile Input
 * Decouples business logic from database schema
 */
export interface StudentEligibilityProfile {
  student_id: string;
  degree?: string | null;
  program?: string | null;
  cgpa?: number | null;
  graduation_year?: number | null;
  preferred_work_mode?: string | null;
  location?: string | null;
  is_verified: boolean;
  academic_verification_status?: VerificationStatus | null;
}

/**
 * Deterministic Eligibility Engine Types
 */
export interface EligibilityEvaluation {
  eligible: boolean;
  blockers: string[];
  passedRules: string[];
  failedRules: string[];
}

/**
 * Controlled Application Readiness Blocker Identifiers
 */
export type ReadinessBlockerCode =
  | 'MISSING_MANDATORY_SKILL'
  | 'INSUFFICIENT_SKILL_LEVEL'
  | 'MISSING_VERIFIED_EVIDENCE'
  | 'INELIGIBLE'
  | 'NO_APPLICATION_ROUTE'
  | 'INCOMPLETE_SKILL_MATCH';

/**
 * Structured Why Match Fact
 */
export interface WhyMatchFact {
  type:
    | 'matched_mandatory_skill'
    | 'matched_optional_skill'
    | 'verified_evidence'
    | 'assessment_benchmark'
    | 'eligibility_passed';
  skill_id?: string;
  skill_name?: string;
  reason_code: string;
  message: string;
}

/**
 * Structured Why Not Me Blocker
 */
export interface WhyNotMeBlocker {
  code: ReadinessBlockerCode;
  skill_id?: string;
  skill_name?: string;
  message: string;
  action: string;
}

/**
 * Mandatory Skill Evidence Status Breakdown
 */
export interface MandatorySkillEvidenceStatus {
  skill_id: string;
  skill_name: string;
  required_level: SkillLevel;
  student_level: SkillLevel | null;
  skill_met: boolean;
  evidence_present: boolean;
  evidence_verified: boolean;
  verified_proofs_count: number;
}

/**
 * Opportunity Skill Match Item
 */
export interface OpportunitySkillMatchItem {
  skill: Skill;
  required_level: SkillLevel;
  required_importance: number;
  is_mandatory: boolean;
  student_level: SkillLevel | null;
  student_confidence: number;
  status: 'met' | 'partial' | 'missing';
}

/**
 * Typed Match Contract
 */
export interface OpportunityMatchResult {
  eligibility: EligibilityEvaluation;
  matchScore: number;
  matchCoverage: number;
  skillMatch: number;
  evidenceScore: number;
  projectRelevance: number | 'unavailable';
  assessmentScore: number;
  interviewScore: number | 'unavailable';
  overallScore: number; // Backward-compatible alias for matchScore
  satisfiedSkills: OpportunitySkillMatchItem[];
  partialSkills: OpportunitySkillMatchItem[];
  missingSkills: OpportunitySkillMatchItem[];
  mandatorySkillStatuses: MandatorySkillEvidenceStatus[];
  evidenceReasons: string[];
  blockers: string[];
  blockerCodes: ReadinessBlockerCode[];
  structuredBlockers: WhyNotMeBlocker[];
  structuredWhyMatch: WhyMatchFact[];
  applicationReady: boolean;
}

/**
 * Human-Readable & Structured Explainability Breakdown
 */
export interface MatchExplanation {
  whyMatch: string[];
  whyNotMe: string[];
  nextBestActions: string[];
  structuredWhyMatch: WhyMatchFact[];
  structuredWhyNotMe: WhyNotMeBlocker[];
}

/**
 * Privacy-Preserving Recruiter Candidate Match Projection
 */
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

export interface SkillGenomeSnapshot {
  skills: StudentSkillDetail[];
  overall_readiness: number;
  total_skills: number;
  verified_evidence_count: number;
}

/**
 * Phase H — Student Application Tracking Types
 */
export type ApplicationStatus =
  | 'saved'
  | 'initiated'
  | 'applied'
  | 'screening'
  | 'shortlisted'
  | 'interview'
  | 'selected'
  | 'rejected'
  | 'withdrawn'
  | 'completed';

export type ApplicationSourceRoute = 'email' | 'url' | 'direct' | 'manual';

export interface StudentApplication {
  id: string;
  student_id: string;
  opportunity_id: string;
  status: ApplicationStatus;
  source_route: ApplicationSourceRoute | null;
  application_url_snapshot: string | null;
  application_email_snapshot: string | null;
  student_notes: string | null;
  recruiter_notes?: string | null;
  reviewed_at?: string | null;
  selected_at?: string | null;
  completed_at?: string | null;
  placement_outcome?: string | null;
  applied_at: string | null;
  created_at: string;
  updated_at: string;
  opportunity?: Opportunity;
  matchScore?: number;
  applicationReady?: boolean;
}

export interface ApplicationTimelineEvent {
  status: ApplicationStatus;
  title: string;
  description: string;
  timestamp: string | null;
  isCurrent: boolean;
  isCompleted: boolean;
}

export interface ApplicationStatusSummary {
  total: number;
  saved: number;
  initiated: number;
  applied: number;
  inProgress: number;
  selected: number;
  rejected: number;
  withdrawn: number;
}

// ==============================================================================
// PHASE I: INDUSTRY LEARNING, TRAINING, CERTIFICATION & MENTORSHIP
// ==============================================================================

export type ProgramType = 'training' | 'certification' | 'workshop' | 'mentorship';
export type ProgramStatus = 'draft' | 'published' | 'closed' | 'completed' | 'cancelled';
export type ProgramDeliveryMode = 'online' | 'on_site' | 'hybrid';
export type EnrollmentStatus = 'enrolled' | 'in_progress' | 'completed' | 'cancelled' | 'withdrawn';
export type EvidenceVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface LearningProgram {
  id: string;
  industry_profile_id: string;
  title: string;
  description: string;
  program_type: ProgramType;
  domain: string;
  delivery_mode: ProgramDeliveryMode;
  duration: string;
  start_date: string | null;
  end_date: string | null;
  registration_deadline: string | null;
  capacity: number;
  is_published: boolean;
  status: ProgramStatus;
  certificate_available: boolean;
  created_at: string;
  updated_at: string;
  company_name?: string;
  enrolled_count?: number;
  is_demo?: boolean;
}

export interface LearningProgramSkill {
  id: string;
  program_id: string;
  skill_id: string;
  target_level: SkillLevel;
  importance: number;
  is_primary: boolean;
  learning_outcome: string | null;
  created_at: string;
  skill?: Skill;
}

export interface LearningProgramWithSkills extends LearningProgram {
  skills: (LearningProgramSkill & { skill: Skill })[];
  relevance?: ProgramRelevanceResult;
  studentEnrollment?: LearningEnrollment | null;
}

export interface LearningEnrollment {
  id: string;
  student_id: string;
  program_id: string;
  status: EnrollmentStatus;
  progress_percent: number;
  enrolled_at: string;
  started_at: string | null;
  completed_at: string | null;
  certificate_url: string | null;
  certificate_reference: string | null;
  student_notes: string | null;
  created_at: string;
  updated_at: string;
  program?: LearningProgram;
}

export interface LearningEvidenceRequest {
  id: string;
  enrollment_id: string;
  student_id: string;
  program_id: string;
  requested_skill_id: string;
  completion_reference: string;
  verification_status: EvidenceVerificationStatus;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  review_notes: string | null;
  created_at: string;
  updated_at: string;
  skill?: Skill;
  program?: LearningProgram;
  student?: Profile;
}

export interface ProgramSkillGapItem {
  skillId: string;
  skillName: string;
  domain: string;
  targetLevel: SkillLevel;
  studentLevel: SkillLevel | 'none';
  targetRank: number;
  studentRank: number;
  gap: number;
  isMissing: boolean;
  isPartial: boolean;
  isStrong: boolean;
}

export type RelevanceCategory = 'RELEVANT' | 'PARTIAL' | 'ALREADY_STRONG';

export interface ProgramRelevanceResult {
  relevanceScore: number;
  relevanceCategory: RelevanceCategory;
  targetGaps: ProgramSkillGapItem[];
  whyRecommended: string[];
  isRecommended: boolean;
}

export interface StudentLearningSummary {
  totalEnrolled: number;
  inProgress: number;
  completed: number;
  certificatesEarned: number;
}

/**
 * Phase J — Academician Opportunities & Academia–Industry Collaboration Types
 */
export type CollaborationType =
  | 'faculty_internship'
  | 'industrial_training'
  | 'fdp'
  | 'consultancy'
  | 'research_collaboration'
  | 'mentorship'
  | 'workshop'
  | 'guest_lecture'
  | 'innovation_challenge'
  | 'live_industry_project';

export type CollaborationStatus =
  | 'draft'
  | 'published'
  | 'closed'
  | 'completed'
  | 'cancelled';

export type FacultyApplicationStatus =
  | 'interested'
  | 'applied'
  | 'under_review'
  | 'shortlisted'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'completed';

export type ParticipationStatus =
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface CollaborationOpportunity {
  id: string;
  organizer_profile_id: string;
  organizer_institution_id: string | null;
  organizer_type: 'industry' | 'institution';
  organization_name: string;
  title: string;
  description: string;
  collaboration_type: CollaborationType;
  domain: string;
  delivery_mode: 'online' | 'on_site' | 'hybrid';
  duration: string;
  start_date: string | null;
  end_date: string | null;
  registration_deadline: string | null;
  capacity: number;
  eligibility_description: string | null;
  required_qualification: string | null;
  required_department: string | null;
  min_experience_years: number;
  status: CollaborationStatus;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CollaborationOpportunitySkill {
  id: string;
  opportunity_id: string;
  skill_id: string;
  minimum_level: SkillLevel;
  importance: number;
  is_primary: boolean;
  created_at: string;
  skill?: Skill;
}

export interface FacultyCollaborationApplication {
  id: string;
  faculty_id: string;
  opportunity_id: string;
  status: FacultyApplicationStatus;
  cover_note: string | null;
  experience_years: number | null;
  specialization: string | null;
  applied_at: string;
  updated_at: string;
  created_at: string;
}

export interface CollaborationParticipation {
  id: string;
  application_id: string;
  opportunity_id: string;
  faculty_id: string;
  participation_status: ParticipationStatus;
  started_at: string | null;
  completed_at: string | null;
  outcome: string | null;
  outcome_reference: string | null;
  organizer_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CollaborationOpportunityWithSkills extends CollaborationOpportunity {
  skills: (CollaborationOpportunitySkill & { skill: Skill })[];
  facultyApplication?: FacultyCollaborationApplication | null;
  facultyParticipation?: CollaborationParticipation | null;
  applicantCount?: number;
  eligibility?: FacultyEligibilityResult;
}

export interface FacultyCollaborationApplicationDetail extends FacultyCollaborationApplication {
  opportunity: CollaborationOpportunityWithSkills;
  faculty: Profile;
  participation?: CollaborationParticipation | null;
}

export interface FacultyEligibilityResult {
  isEligible: boolean;
  reasons: string[];
  blockers: string[];
}

export interface FacultyCollaborationSummary {
  totalApplications: number;
  underReview: number;
  accepted: number;
  completed: number;
}

export interface OrganizerCollaborationSummary {
  totalOpportunities: number;
  published: number;
  draft: number;
  totalApplicants: number;
  acceptedParticipants: number;
}

/**
 * Phase K — Student Digital Portfolio & Secure Document Types
 */
export type ProjectVerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type AchievementType = 'award' | 'competition' | 'publication' | 'presentation' | 'innovation' | 'volunteering' | 'other';
export type DocumentType = 'resume' | 'certificate' | 'internship_report' | 'academic_record' | 'project_report' | 'other';

export interface StudentProject {
  id: string;
  student_id: string;
  title: string;
  description: string;
  domain: string;
  role: string;
  organization_name: string | null;
  project_url: string | null;
  start_date: string | null;
  end_date: string | null;
  verification_status: ProjectVerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentAchievement {
  id: string;
  student_id: string;
  title: string;
  description: string;
  achievement_type: AchievementType;
  issuer: string;
  achievement_date: string | null;
  reference_url: string | null;
  verification_status: ProjectVerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentDocument {
  id: string;
  student_id: string;
  document_type: DocumentType;
  title: string;
  file_name: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  verification_status: ProjectVerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
}

export interface StudentPortfolioSettings {
  id: string;
  student_id: string;
  is_public: boolean;
  share_token: string;
  show_cgpa: boolean;
  show_contact: boolean;
  show_assessments: boolean;
  show_projects: boolean;
  show_achievements: boolean;
  show_certifications: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioCompletenessSection {
  sectionKey: string;
  sectionTitle: string;
  isCompleted: boolean;
  currentCount: number;
  requiredCount: number;
  weight: number;
  earnedScore: number;
  guidanceTip: string;
}

export interface PortfolioCompletenessResult {
  completenessPercentage: number;
  sections: PortfolioCompletenessSection[];
  isProfileComplete: boolean;
  completedSectionCount: number;
  totalSectionCount: number;
}

export interface StudentDigitalPortfolio {
  profile: Profile;
  academicProfile: StudentAcademicProfile | null;
  skills: StudentSkillDetail[];
  skillEvidence: SkillEvidence[];
  assessmentAttempts: AssessmentAttemptDetail[];
  learningEnrollments: LearningEnrollment[];
  applications: StudentApplication[];
  projects: StudentProject[];
  achievements: StudentAchievement[];
  documents: StudentDocument[];
  settings: StudentPortfolioSettings;
  completeness: PortfolioCompletenessResult;
  stats: {
    totalSkills: number;
    verifiedSkills: number;
    verifiedEvidenceCount: number;
    completedAssessments: number;
    completedLearningPrograms: number;
    activeApplications: number;
    projectCount: number;
    achievementCount: number;
    documentCount: number;
  };
}

export interface PublicDigitalPortfolio {
  profile: Pick<Profile, 'full_name' | 'bio' | 'avatar_url'>;
  academicProfile?: Pick<StudentAcademicProfile, 'program' | 'degree' | 'graduation_year' | 'cgpa'> | null;
  institutionName?: string;
  departmentName?: string;
  skills: {
    name: string;
    level: SkillLevel;
    confidence_score: number;
    category: string;
    verifiedEvidenceCount: number;
  }[];
  assessments?: {
    title: string;
    score: number;
    percentage: number;
    completedAt: string;
  }[];
  certifications?: {
    programTitle: string;
    provider: string;
    completedAt: string;
  }[];
  projects?: Pick<StudentProject, 'id' | 'title' | 'description' | 'domain' | 'role' | 'organization_name' | 'project_url' | 'verification_status'>[];
  achievements?: Pick<StudentAchievement, 'id' | 'title' | 'description' | 'achievement_type' | 'issuer' | 'achievement_date' | 'reference_url' | 'verification_status'>[];
  isPublic: boolean;
  showCgpa: boolean;
}

/**
 * Phase L — Institution Analytics & Skill Development Monitoring Types
 */

export interface InstitutionAnalyticsFilters {
  department_id?: string | null;
  academic_program?: string | null;
  time_period?: '30d' | '90d' | '1y' | 'all';
}

export interface InstitutionExecutiveKPIs {
  totalStudents: number;
  studentsWithVerifiedSkills: number;
  averageVerifiedSkillCoverage: number; // percentage (0-100)
  assessmentCompletionRate: number; // percentage (0-100)
  learningParticipationCount: number;
  learningCompletionRate: number; // percentage (0-100)
  applicationParticipationCount: number;
  placementReadyStudentCount: number; // Students matching 100% on at least 1 active opportunity
  majorSkillGapStudentCount: number; // Students with unmet mandatory requirements
}

export interface InstitutionSkillDistributionItem {
  skillId: string;
  skillName: string;
  categoryName: string;
  expertCount: number;
  advancedCount: number;
  intermediateCount: number;
  beginnerCount: number;
  unassessedCount: number;
  averageConfidence: number;
  verifiedEvidenceCount: number;
}

export interface InstitutionAssessmentAnalytics {
  totalAttempts: number;
  submittedAttempts: number;
  averageScorePercentage: number;
  overallPassRate: number; // percentage (0-100)
  studentsNotAssessedCount: number;
  assessmentTypeBreakdown: {
    type: AssessmentType;
    attemptCount: number;
    averageScore: number;
  }[];
}

export interface InstitutionLearningAnalytics {
  totalEnrollments: number;
  inProgressCount: number;
  completedCount: number;
  completionRate: number; // percentage (0-100)
  certificatesEarnedCount: number;
  programTypeBreakdown: {
    type: string;
    enrolledCount: number;
    completedCount: number;
  }[];
}

export interface InstitutionPlacementAnalytics {
  totalApplications: number;
  savedCount: number;
  initiatedCount: number;
  appliedCount: number;
  shortlistedCount: number;
  interviewCount: number;
  selectedCount: number;
  rejectedCount: number;
  withdrawnCount: number;
  readinessTiers: {
    applicationReady: number; // 100% match
    nearlyReady: number; // 80-99% match
    developing: number; // 1-79% match
    notStarted: number; // 0% match / empty genome
  };
}

export interface InstitutionSkillGapItem {
  skillId: string;
  skillName: string;
  categoryName: string;
  affectedStudentCount: number;
  recommendedProgramCount: number;
  recommendedPrograms: {
    id: string;
    title: string;
    companyName: string;
    programType: string;
  }[];
}

export interface InstitutionDemandVsSupplyItem {
  skillId: string;
  skillName: string;
  categoryName: string;
  industryDemandOpportunitiesCount: number;
  studentsAtOrAboveLevelCount: number;
  gapCount: number;
  coverageRatio: number; // percentage (0-100+)
}

export interface InstitutionDepartmentMetric {
  departmentId: string;
  departmentName: string;
  studentCount: number;
  verifiedSkillCoverage: number; // percentage (0-100)
  assessmentCompletionRate: number; // percentage (0-100)
  learningCompletionRate: number; // percentage (0-100)
  applicationActivityCount: number;
  placementReadyCount: number;
}

export interface InstitutionProgramMetric {
  programName: string;
  studentCount: number;
  averageVerifiedSkills: number;
  assessmentCompletionRate: number;
  learningCompletionRate: number;
  placementReadyCount: number;
}

export interface InstitutionStudentRosterItem {
  id: string;
  fullName: string;
  program: string;
  degree: string;
  departmentName: string;
  graduationYear: number;
  cgpa: number | null;
  verifiedSkillsCount: number;
  completedAssessmentsCount: number;
  completedLearningCount: number;
  applicationsCount: number;
  placementReady: boolean;
  academicVerificationStatus: string;
}

export interface InstitutionFacultyCollaborationSummary {
  totalFacultyPrograms: number;
  fdpCount: number;
  researchCollaborationCount: number;
  industrialTrainingCount: number;
  mentorshipCount: number;
  completedParticipationCount: number;
}

export interface InstitutionAnalyticsSummary {
  institution: {
    id: string;
    name: string;
    short_name: string | null;
    type: InstitutionType;
    location: string;
    is_verified: boolean;
  };
  executiveKPIs: InstitutionExecutiveKPIs;
  skillDistribution: InstitutionSkillDistributionItem[];
  assessmentAnalytics: InstitutionAssessmentAnalytics;
  learningAnalytics: InstitutionLearningAnalytics;
  placementAnalytics: InstitutionPlacementAnalytics;
  skillGaps: InstitutionSkillGapItem[];
  demandVsSupply: InstitutionDemandVsSupplyItem[];
  departmentMetrics: InstitutionDepartmentMetric[];
  programMetrics: InstitutionProgramMetric[];
  studentRoster: InstitutionStudentRosterItem[];
  facultyCollaboration: InstitutionFacultyCollaborationSummary;
  appliedFilters: InstitutionAnalyticsFilters;
  generatedAt: string;
}

// ==============================================================================
// PHASE M: INDUSTRY RECRUITMENT, CANDIDATE SHORTLISTING & PLACEMENT MANAGEMENT
// ==============================================================================

export interface ApplicationStatusHistory {
  id: string;
  application_id: string;
  from_status: ApplicationStatus;
  to_status: ApplicationStatus;
  changed_by: string;
  note: string | null;
  created_at: string;
  changed_by_name?: string;
}

export interface RecruiterMandatorySkillItem {
  skillName: string;
  requiredLevel: string;
  candidateLevel: string;
  isMet: boolean;
  isVerified: boolean;
}

export interface RecruiterInterviewSummary {
  completed: boolean;
  overallScore: number | null;
  strengths: string[];
  improvements: string[];
  completedAt: string | null;
}

export interface RecruiterCandidateView {
  applicationId: string;
  studentId: string;
  opportunityId: string;
  opportunityTitle: string;
  candidateName: string;
  academicProgram: string;
  degree: string;
  institutionName: string;
  departmentName: string;
  graduationYear: number | null;
  cgpa: number | null;
  academicVerificationStatus: string;
  matchScore: number;
  matchCoverage: number;
  isEligible: boolean;
  eligibilityReasons: string[];
  isApplicationReady: boolean;
  mandatorySkillsMetCount: number;
  mandatorySkillsTotal: number;
  mandatorySkillsBreakdown: RecruiterMandatorySkillItem[];
  verifiedSkillsCount: number;
  assessmentsCompletedCount: number;
  averageAssessmentScore: number;
  learningProgramsCompletedCount: number;
  portfolioCompletenessScore: number;
  hasPublicPortfolio: boolean;
  portfolioShareToken: string | null;
  interviewSummary: RecruiterInterviewSummary | null;
  currentStatus: ApplicationStatus;
  sourceRoute: string | null;
  appliedAt: string | null;
  reviewedAt: string | null;
  selectedAt: string | null;
  completedAt: string | null;
  placementOutcome: string | null;
  recruiterNotes: string | null;
  studentNotes: string | null;
  statusHistory: ApplicationStatusHistory[];
}

export interface RecruiterOpportunityBreakdownItem {
  opportunityId: string;
  opportunityTitle: string;
  opportunityType: string;
  domain: string;
  totalApplications: number;
  appliedCount: number;
  screeningCount: number;
  shortlistedCount: number;
  interviewCount: number;
  selectedCount: number;
  rejectedCount: number;
  completedCount: number;
  eligibleCount: number;
  match100Count: number;
  match90to99Count: number;
  matchBelow90Count: number;
  skillDemandInsights: {
    skillName: string;
    requiredLevel: string;
    candidatesMeetingCount: number;
    candidatesBelowCount: number;
  }[];
}

export interface IndustryRecruitmentAnalytics {
  totalOpportunities: number;
  activeOpportunities: number;
  totalApplications: number;
  appliedCount: number;
  screeningCount: number;
  shortlistedCount: number;
  interviewCount: number;
  selectedCount: number;
  rejectedCount: number;
  completedCount: number;
  shortlistRate: number;
  interviewRate: number;
  selectionRate: number;
  completionRate: number;
  opportunityBreakdown: RecruiterOpportunityBreakdownItem[];
}

export interface RecruiterApplicationFilters {
  status?: ApplicationStatus;
  minMatch?: number;
  maxMatch?: number;
  isEligibleOnly?: boolean;
  mandatoryMetOnly?: boolean;
  academicProgram?: string;
  sortBy?: "match" | "date" | "skills" | "score";
  sortOrder?: "asc" | "desc";
  query?: string;
}


