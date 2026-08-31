import type {
  Profile,
  StudentAcademicProfile,
  StudentSkillDetail,
  AssessmentAttemptDetail,
  LearningEnrollment,
  StudentProject,
  StudentAchievement,
  StudentDocument,
  PortfolioCompletenessResult,
  PortfolioCompletenessSection,
} from "@/types/domain";

/**
 * Deterministic Portfolio Completeness Calculation Engine
 * Pure mathematical scoring based on verified presence of data in each section.
 * Zero AI hallucination or heuristic guessing.
 */
export function calculatePortfolioCompleteness(data: {
  profile: Profile;
  academicProfile?: StudentAcademicProfile | null;
  skills: StudentSkillDetail[];
  assessmentAttempts: AssessmentAttemptDetail[];
  learningEnrollments: LearningEnrollment[];
  projects: StudentProject[];
  achievements: StudentAchievement[];
  documents: StudentDocument[];
}): PortfolioCompletenessResult {
  const sections: PortfolioCompletenessSection[] = [];

  // 1. Profile Basics (10%)
  const hasBio = Boolean(data.profile.bio && data.profile.bio.length >= 10);
  const profileEarned = hasBio ? 10 : 5;
  sections.push({
    sectionKey: "profile",
    sectionTitle: "Personal Bio & Identity",
    isCompleted: hasBio,
    currentCount: hasBio ? 1 : 0,
    requiredCount: 1,
    weight: 10,
    earnedScore: profileEarned,
    guidanceTip: hasBio ? "Complete bio profile." : "Add a professional bio highlighting your AYUSH focus area.",
  });

  // 2. Academic Summary (15%)
  const hasAcademic = Boolean(data.academicProfile && data.academicProfile.degree && data.academicProfile.program);
  const academicEarned = hasAcademic ? 15 : 0;
  sections.push({
    sectionKey: "academic",
    sectionTitle: "Academic Standing & Affiliation",
    isCompleted: hasAcademic,
    currentCount: hasAcademic ? 1 : 0,
    requiredCount: 1,
    weight: 15,
    earnedScore: academicEarned,
    guidanceTip: hasAcademic ? "Academic affiliation verified." : "Confirm your AYUSH college, department, and graduation year.",
  });

  // 3. Verified Skill Genome (20%)
  const verifiedSkillsCount = data.skills.filter(
    (s) => (s.evidence && s.evidence.length > 0) || s.level !== "beginner"
  ).length;
  const skillsCompleted = verifiedSkillsCount >= 2;
  const skillsEarned = Math.min(20, Math.round((verifiedSkillsCount / 2) * 20));
  sections.push({
    sectionKey: "skills",
    sectionTitle: "Verified Skill Genome",
    isCompleted: skillsCompleted,
    currentCount: verifiedSkillsCount,
    requiredCount: 2,
    weight: 20,
    earnedScore: skillsEarned,
    guidanceTip: skillsCompleted
      ? "Demonstrated verified competencies in Skill Genome."
      : "Complete clinical assessments to verify at least 2 canonical AYUSH skills.",
  });

  // 4. Clinical Assessments (15%)
  const passedAssessmentsCount = data.assessmentAttempts.filter(
    (a) => a.status === "submitted"
  ).length;
  const assessmentsCompleted = passedAssessmentsCount >= 1;
  const assessmentsEarned = assessmentsCompleted ? 15 : (data.assessmentAttempts.length > 0 ? 8 : 0);
  sections.push({
    sectionKey: "assessments",
    sectionTitle: "Standardized Assessments",
    isCompleted: assessmentsCompleted,
    currentCount: passedAssessmentsCount,
    requiredCount: 1,
    weight: 15,
    earnedScore: assessmentsEarned,
    guidanceTip: assessmentsCompleted
      ? "Standardized clinical assessment benchmarks recorded."
      : "Attempt clinical OSCE or MCQ assessments to establish verified benchmarks.",
  });

  // 5. Learning & Certifications (10%)
  const completedLearningCount = data.learningEnrollments.filter((e) => e.status === "completed").length;
  const learningCompleted = completedLearningCount >= 1;
  const learningEarned = learningCompleted ? 10 : (data.learningEnrollments.length > 0 ? 5 : 0);
  sections.push({
    sectionKey: "learning",
    sectionTitle: "Industry Learning & Certifications",
    isCompleted: learningCompleted,
    currentCount: completedLearningCount,
    requiredCount: 1,
    weight: 10,
    earnedScore: learningEarned,
    guidanceTip: learningCompleted
      ? "Completed certified industry learning modules."
      : "Enroll in industry-sponsored workshops or GMP masterclasses.",
  });

  // 6. Projects & Clinical Studies (10%)
  const projectCount = data.projects.length;
  const projectsCompleted = projectCount >= 1;
  const projectsEarned = projectsCompleted ? 10 : 0;
  sections.push({
    sectionKey: "projects",
    sectionTitle: "Projects & Clinical Case Studies",
    isCompleted: projectsCompleted,
    currentCount: projectCount,
    requiredCount: 1,
    weight: 10,
    earnedScore: projectsEarned,
    guidanceTip: projectsCompleted ? "Projects showcased." : "Add clinical case studies, monographs, or research projects.",
  });

  // 7. Honors & Achievements (10%)
  const achievementCount = data.achievements.length;
  const achievementsCompleted = achievementCount >= 1;
  const achievementsEarned = achievementsCompleted ? 10 : 0;
  sections.push({
    sectionKey: "achievements",
    sectionTitle: "Honors & Achievements",
    isCompleted: achievementsCompleted,
    currentCount: achievementCount,
    requiredCount: 1,
    weight: 10,
    earnedScore: achievementsEarned,
    guidanceTip: achievementsCompleted ? "Honors recorded." : "Add awards, conference presentations, or publications.",
  });

  // 8. Secure Documents (10%)
  const docCount = data.documents.length;
  const docsCompleted = docCount >= 1;
  const docsEarned = docsCompleted ? 10 : 0;
  sections.push({
    sectionKey: "documents",
    sectionTitle: "Verified Supporting Documents",
    isCompleted: docsCompleted,
    currentCount: docCount,
    requiredCount: 1,
    weight: 10,
    earnedScore: docsEarned,
    guidanceTip: docsCompleted ? "Documents securely deposited." : "Upload your resume or academic transcript.",
  });

  const totalScore = sections.reduce((sum, s) => sum + s.earnedScore, 0);
  const completedSectionCount = sections.filter((s) => s.isCompleted).length;

  return {
    completenessPercentage: Math.min(100, Math.max(0, totalScore)),
    sections,
    isProfileComplete: totalScore >= 75,
    completedSectionCount,
    totalSectionCount: sections.length,
  };
}
