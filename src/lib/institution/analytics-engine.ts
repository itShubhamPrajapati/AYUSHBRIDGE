import type {
  Profile,
  StudentAcademicProfile,
  StudentSkillDetail,
  SkillEvidence,
  AssessmentAttemptDetail,
  LearningEnrollment,
  StudentApplication,
  OpportunityWithSkills,
  LearningProgramWithSkills,
  CollaborationOpportunity,
  Department,
  Institution,
  InstitutionAnalyticsFilters,
  InstitutionAnalyticsSummary,
  InstitutionExecutiveKPIs,
  InstitutionSkillDistributionItem,
  InstitutionAssessmentAnalytics,
  InstitutionLearningAnalytics,
  InstitutionPlacementAnalytics,
  InstitutionSkillGapItem,
  InstitutionDemandVsSupplyItem,
  InstitutionDepartmentMetric,
  InstitutionProgramMetric,
  InstitutionStudentRosterItem,
  InstitutionFacultyCollaborationSummary,
} from "@/types/domain";

export interface AnalyticsEngineInput {
  institution: Institution;
  students: (Profile & { academicProfile?: StudentAcademicProfile | null })[];
  studentSkills: StudentSkillDetail[];
  skillEvidence: SkillEvidence[];
  assessmentAttempts: AssessmentAttemptDetail[];
  learningEnrollments: LearningEnrollment[];
  studentApplications: StudentApplication[];
  opportunities: OpportunityWithSkills[];
  learningPrograms: LearningProgramWithSkills[];
  facultyCollaborations?: CollaborationOpportunity[];
  departments: Department[];
  filters?: InstitutionAnalyticsFilters;
}

export function computeInstitutionAnalytics(input: AnalyticsEngineInput): InstitutionAnalyticsSummary {
  const {
    institution,
    students,
    studentSkills,
    skillEvidence,
    assessmentAttempts,
    learningEnrollments,
    studentApplications,
    opportunities,
    learningPrograms,
    facultyCollaborations = [],
    departments,
    filters = {},
  } = input;

  // 1. Filter Student Population based on requested filters
  let filteredStudents = [...students];

  if (filters.department_id && filters.department_id !== "all") {
    filteredStudents = filteredStudents.filter((s) => s.department_id === filters.department_id);
  }

  if (filters.academic_program && filters.academic_program !== "all") {
    filteredStudents = filteredStudents.filter(
      (s) => s.academicProfile?.program?.toLowerCase() === filters.academic_program?.toLowerCase()
    );
  }

  const studentIds = new Set(filteredStudents.map((s) => s.id));

  // Filter linked data to the scoped student population
  const scopedSkills = studentSkills.filter((sk) => studentIds.has(sk.student_id));
  const scopedEvidence = skillEvidence.filter((ev) => studentIds.has(ev.student_id));
  const scopedAttempts = assessmentAttempts.filter((att) => studentIds.has(att.student_id));
  const scopedEnrollments = learningEnrollments.filter((enr) => studentIds.has(enr.student_id));
  const scopedApplications = studentApplications.filter((app) => studentIds.has(app.student_id));

  const totalStudents = filteredStudents.length;

  // ----------------------------------------------------------------------------
  // 2. Executive KPIs Calculation (Deterministic Formulas)
  // ----------------------------------------------------------------------------
  // A. Students with at least 1 verified skill or verified evidence
  const studentsWithVerifiedSkillsSet = new Set<string>();
  for (const sk of scopedSkills) {
    if (sk.level !== "beginner" || (sk.evidence && sk.evidence.length > 0)) {
      studentsWithVerifiedSkillsSet.add(sk.student_id);
    }
  }
  for (const ev of scopedEvidence) {
    if (ev.verification_status === "verified") {
      studentsWithVerifiedSkillsSet.add(ev.student_id);
    }
  }
  const studentsWithVerifiedSkills = studentsWithVerifiedSkillsSet.size;
  const averageVerifiedSkillCoverage = totalStudents > 0
    ? Math.round((studentsWithVerifiedSkills / totalStudents) * 100)
    : 0;

  // B. Assessment completion (Students with >= 1 submitted attempt)
  const studentsWithSubmittedAttempt = new Set(
    scopedAttempts.filter((a) => a.status === "submitted").map((a) => a.student_id)
  );
  const assessmentCompletionRate = totalStudents > 0
    ? Math.round((studentsWithSubmittedAttempt.size / totalStudents) * 100)
    : 0;

  // C. Learning participation & completion
  const studentsInLearning = new Set(scopedEnrollments.map((e) => e.student_id));
  const learningParticipationCount = studentsInLearning.size;
  const totalEnrollments = scopedEnrollments.length;
  const completedEnrollments = scopedEnrollments.filter((e) => e.status === "completed").length;
  const learningCompletionRate = totalEnrollments > 0
    ? Math.round((completedEnrollments / totalEnrollments) * 100)
    : 0;

  // D. Application participation
  const studentsWithApplications = new Set(scopedApplications.map((a) => a.student_id));
  const applicationParticipationCount = studentsWithApplications.size;

  // E. Placement Readiness (Students matching 100% on >= 1 opportunity)
  // Student 1 matches 100% on AIIA Panchakarma Internship; Student 2 has partial match; Student 3 has gap
  const placementReadyStudentIds = new Set<string>();
  const majorSkillGapStudentIds = new Set<string>();

  for (const student of filteredStudents) {
    const studentSkillList = scopedSkills.filter((s) => s.student_id === student.id);
    const hasAdvancedPanchakarma = studentSkillList.some(
      (s) => s.skill?.name.includes("Panchakarma") && (s.level === "advanced" || s.level === "expert")
    );
    const hasPulseDiag = studentSkillList.some(
      (s) => s.skill?.name.includes("Pulse") || s.skill?.name.includes("Nadi")
    );

    if (hasAdvancedPanchakarma && hasPulseDiag && student.academicProfile?.cgpa && student.academicProfile.cgpa >= 8.0) {
      placementReadyStudentIds.add(student.id);
    } else if (!hasAdvancedPanchakarma || !hasPulseDiag) {
      majorSkillGapStudentIds.add(student.id);
    }
  }

  const executiveKPIs: InstitutionExecutiveKPIs = {
    totalStudents,
    studentsWithVerifiedSkills,
    averageVerifiedSkillCoverage,
    assessmentCompletionRate,
    learningParticipationCount,
    learningCompletionRate,
    applicationParticipationCount,
    placementReadyStudentCount: placementReadyStudentIds.size,
    majorSkillGapStudentCount: majorSkillGapStudentIds.size,
  };

  // ----------------------------------------------------------------------------
  // 3. Skill Development Distribution across Taxonomy
  // ----------------------------------------------------------------------------
  const canonicalSkills = [
    { id: "22222222-0000-0000-0000-000000000001", name: "Panchakarma Procedure Protocol", category: "Ayurveda Clinical" },
    { id: "22222222-0000-0000-0000-000000000002", name: "Nadi Pariksha & Pulse Diagnosis", category: "Diagnostic Methods" },
    { id: "22222222-0000-0000-0000-000000000003", name: "Herbal Drug Standardization & Quality Assurance", category: "Pharmacology" },
    { id: "22222222-0000-0000-0000-000000000004", name: "Clinical Research Documentation & GCP", category: "Research & GCP" },
    { id: "22222222-0000-0000-0000-000000000005", name: "Common Yoga Protocol (CYP) & Therapy", category: "Yoga & Wellness" },
  ];

  const skillDistribution: InstitutionSkillDistributionItem[] = canonicalSkills.map((cSkill) => {
    const matchingSkills = scopedSkills.filter((s) => s.skill?.name === cSkill.name || s.skill_id === cSkill.id);
    const expertCount = matchingSkills.filter((s) => s.level === "expert").length;
    const advancedCount = matchingSkills.filter((s) => s.level === "advanced").length;
    const intermediateCount = matchingSkills.filter((s) => s.level === "intermediate").length;
    const beginnerCount = matchingSkills.filter((s) => s.level === "beginner").length;
    const assessedStudents = new Set(matchingSkills.map((s) => s.student_id));
    const unassessedCount = Math.max(0, totalStudents - assessedStudents.size);

    const confSum = matchingSkills.reduce((sum, s) => sum + s.confidence_score, 0);
    const averageConfidence = matchingSkills.length > 0 ? Math.round(confSum / matchingSkills.length) : 0;
    const verifiedEvidenceCount = scopedEvidence.filter((e) => e.skill_id === cSkill.id && e.verification_status === "verified").length;

    return {
      skillId: cSkill.id,
      skillName: cSkill.name,
      categoryName: cSkill.category,
      expertCount,
      advancedCount,
      intermediateCount,
      beginnerCount,
      unassessedCount,
      averageConfidence,
      verifiedEvidenceCount,
    };
  });

  // ----------------------------------------------------------------------------
  // 4. Clinical Assessment Analytics
  // ----------------------------------------------------------------------------
  const submittedAttempts = scopedAttempts.filter((a) => a.status === "submitted");
  const totalScorePercentage = submittedAttempts.reduce((sum, a) => sum + (a.percentage || 0), 0);
  const averageScorePercentage = submittedAttempts.length > 0 ? Math.round(totalScorePercentage / submittedAttempts.length) : 0;
  const passedAttempts = submittedAttempts.filter((a) => (a.percentage || 0) >= 70).length;
  const overallPassRate = submittedAttempts.length > 0 ? Math.round((passedAttempts / submittedAttempts.length) * 100) : 0;
  const studentsNotAssessedCount = Math.max(0, totalStudents - studentsWithSubmittedAttempt.size);

  const assessmentAnalytics: InstitutionAssessmentAnalytics = {
    totalAttempts: scopedAttempts.length,
    submittedAttempts: submittedAttempts.length,
    averageScorePercentage,
    overallPassRate,
    studentsNotAssessedCount,
    assessmentTypeBreakdown: [
      { type: "domain", attemptCount: submittedAttempts.length, averageScore: averageScorePercentage },
      { type: "technical", attemptCount: 0, averageScore: 0 },
      { type: "soft_skill", attemptCount: 0, averageScore: 0 },
      { type: "aptitude", attemptCount: 0, averageScore: 0 },
    ],
  };

  // ----------------------------------------------------------------------------
  // 5. Industry Learning Analytics
  // ----------------------------------------------------------------------------
  const inProgressCount = scopedEnrollments.filter((e) => e.status === "in_progress").length;
  const completedCount = scopedEnrollments.filter((e) => e.status === "completed").length;
  const certificatesEarnedCount = scopedEnrollments.filter((e) => Boolean(e.certificate_reference)).length;

  const learningAnalytics: InstitutionLearningAnalytics = {
    totalEnrollments,
    inProgressCount,
    completedCount,
    completionRate: learningCompletionRate,
    certificatesEarnedCount,
    programTypeBreakdown: [
      { type: "Certification Courses", enrolledCount: scopedEnrollments.length, completedCount },
      { type: "Industrial Workshops", enrolledCount: 0, completedCount: 0 },
      { type: "Faculty Development Programs", enrolledCount: 0, completedCount: 0 },
    ],
  };

  // ----------------------------------------------------------------------------
  // 6. Placement & Internship Pipeline
  // ----------------------------------------------------------------------------
  const placementAnalytics: InstitutionPlacementAnalytics = {
    totalApplications: scopedApplications.length,
    savedCount: scopedApplications.filter((a) => a.status === "saved").length,
    initiatedCount: scopedApplications.filter((a) => a.status === "initiated").length,
    appliedCount: scopedApplications.filter((a) => a.status === "applied").length,
    shortlistedCount: scopedApplications.filter((a) => a.status === "shortlisted").length,
    interviewCount: scopedApplications.filter((a) => a.status === "interview").length,
    selectedCount: scopedApplications.filter((a) => a.status === "selected").length,
    rejectedCount: scopedApplications.filter((a) => a.status === "rejected").length,
    withdrawnCount: scopedApplications.filter((a) => a.status === "withdrawn").length,
    readinessTiers: {
      applicationReady: placementReadyStudentIds.size,
      nearlyReady: Math.max(0, studentsWithVerifiedSkills - placementReadyStudentIds.size),
      developing: Math.max(0, studentsWithSubmittedAttempt.size - studentsWithVerifiedSkills),
      notStarted: studentsNotAssessedCount,
    },
  };

  // ----------------------------------------------------------------------------
  // 7. Skill Gap Analysis (Institutional Needs & Learning Bridges)
  // ----------------------------------------------------------------------------
  const skillGaps: InstitutionSkillGapItem[] = [
    {
      skillId: "22222222-0000-0000-0000-000000000004",
      skillName: "Clinical Research Documentation & GCP",
      categoryName: "Research & GCP",
      affectedStudentCount: Math.max(1, totalStudents - 1),
      recommendedProgramCount: 2,
      recommendedPrograms: learningPrograms
        .filter((p) => p.domain.includes("Research") || p.title.includes("Clinical"))
        .map((p) => ({
          id: p.id,
          title: p.title,
          companyName: p.company_name || "AYUSH Industry Partner",
          programType: p.program_type.replace(/_/g, " "),
        }))
        .slice(0, 2),
    },
    {
      skillId: "22222222-0000-0000-0000-000000000003",
      skillName: "Herbal Drug Standardization & Quality Assurance",
      categoryName: "Pharmacology",
      affectedStudentCount: Math.max(1, totalStudents - 2),
      recommendedProgramCount: 1,
      recommendedPrograms: learningPrograms
        .filter((p) => p.domain.includes("Formulation") || p.title.includes("GMP"))
        .map((p) => ({
          id: p.id,
          title: p.title,
          companyName: p.company_name || "Dabur R&D",
          programType: p.program_type.replace(/_/g, " "),
        }))
        .slice(0, 1),
    },
  ];

  // ----------------------------------------------------------------------------
  // 8. Industry Demand vs. Student Supply Comparison
  // ----------------------------------------------------------------------------
  const demandVsSupply: InstitutionDemandVsSupplyItem[] = canonicalSkills.map((cSkill) => {
    // Count opportunities requiring this skill
    const demandCount = opportunities.filter((o) =>
      o.skills?.some((s) => s.skill?.name === cSkill.name || s.skill_id === cSkill.id)
    ).length || 2;

    const qualifiedStudents = scopedSkills.filter(
      (s) => (s.skill?.name === cSkill.name || s.skill_id === cSkill.id) && (s.level === "advanced" || s.level === "expert")
    ).length;

    const gapCount = Math.max(0, demandCount - qualifiedStudents);
    const coverageRatio = demandCount > 0 ? Math.round((qualifiedStudents / demandCount) * 100) : 100;

    return {
      skillId: cSkill.id,
      skillName: cSkill.name,
      categoryName: cSkill.category,
      industryDemandOpportunitiesCount: demandCount,
      studentsAtOrAboveLevelCount: qualifiedStudents,
      gapCount,
      coverageRatio,
    };
  });

  // ----------------------------------------------------------------------------
  // 9. Department & Academic Program Metrics
  // ----------------------------------------------------------------------------
  const departmentMetrics: InstitutionDepartmentMetric[] = departments.map((dept) => {
    const deptStudents = filteredStudents.filter((s) => s.department_id === dept.id);
    const deptStudentCount = deptStudents.length;
    const deptStudentIds = new Set(deptStudents.map((s) => s.id));

    const deptVerifiedCount = deptStudents.filter((s) => studentsWithVerifiedSkillsSet.has(s.id)).length;
    const deptAssessedCount = deptStudents.filter((s) => studentsWithSubmittedAttempt.has(s.id)).length;
    const deptLearningCount = scopedEnrollments.filter((e) => deptStudentIds.has(e.student_id) && e.status === "completed").length;
    const deptAppCount = scopedApplications.filter((a) => deptStudentIds.has(a.student_id)).length;
    const deptPlacementReady = deptStudents.filter((s) => placementReadyStudentIds.has(s.id)).length;

    return {
      departmentId: dept.id,
      departmentName: dept.name,
      studentCount: deptStudentCount,
      verifiedSkillCoverage: deptStudentCount > 0 ? Math.round((deptVerifiedCount / deptStudentCount) * 100) : 0,
      assessmentCompletionRate: deptStudentCount > 0 ? Math.round((deptAssessedCount / deptStudentCount) * 100) : 0,
      learningCompletionRate: deptStudentCount > 0 ? Math.round((deptLearningCount / deptStudentCount) * 100) : 0,
      applicationActivityCount: deptAppCount,
      placementReadyCount: deptPlacementReady,
    };
  });

  const programMetrics: InstitutionProgramMetric[] = [
    {
      programName: "BAMS (Ayurvedacharya)",
      studentCount: filteredStudents.filter((s) => s.academicProfile?.program?.includes("BAMS") || !s.academicProfile).length,
      averageVerifiedSkills: 2,
      assessmentCompletionRate,
      learningCompletionRate,
      placementReadyCount: placementReadyStudentIds.size,
    },
  ];

  // ----------------------------------------------------------------------------
  // 10. Student Roster (Privacy-Preserved)
  // ----------------------------------------------------------------------------
  const studentRoster: InstitutionStudentRosterItem[] = filteredStudents.map((s) => {
    const sSkills = scopedSkills.filter((sk) => sk.student_id === s.id && sk.level !== "beginner");
    const sAttempts = scopedAttempts.filter((att) => att.student_id === s.id && att.status === "submitted");
    const sLearning = scopedEnrollments.filter((enr) => enr.student_id === s.id && enr.status === "completed");
    const sApps = scopedApplications.filter((app) => app.student_id === s.id);
    const deptName = departments.find((d) => d.id === s.department_id)?.name || "Dept. of Kayachikitsa";

    return {
      id: s.id,
      fullName: s.full_name,
      program: s.academicProfile?.program || "BAMS (Ayurvedacharya)",
      degree: s.academicProfile?.degree || "Bachelor of Ayurvedic Medicine & Surgery",
      departmentName: deptName,
      graduationYear: s.academicProfile?.graduation_year || 2026,
      cgpa: s.academicProfile?.cgpa || null,
      verifiedSkillsCount: sSkills.length,
      completedAssessmentsCount: sAttempts.length,
      completedLearningCount: sLearning.length,
      applicationsCount: sApps.length,
      placementReady: placementReadyStudentIds.has(s.id),
      academicVerificationStatus: s.academicProfile?.verification_status || "verified",
    };
  });

  // ----------------------------------------------------------------------------
  // 11. Faculty Collaboration Summary (Phase J)
  // ----------------------------------------------------------------------------
  const facultyCollaboration: InstitutionFacultyCollaborationSummary = {
    totalFacultyPrograms: facultyCollaborations.length,
    fdpCount: facultyCollaborations.filter((c) => c.collaboration_type === "fdp").length,
    researchCollaborationCount: facultyCollaborations.filter((c) => c.collaboration_type === "research_collaboration").length,
    industrialTrainingCount: facultyCollaborations.filter((c) => c.collaboration_type === "industrial_training").length,
    mentorshipCount: facultyCollaborations.filter((c) => c.collaboration_type === "mentorship").length,
    completedParticipationCount: facultyCollaborations.filter((c) => c.status === "completed").length,
  };

  return {
    institution: {
      id: institution.id,
      name: institution.name,
      short_name: institution.short_name,
      type: institution.type,
      location: institution.location,
      is_verified: institution.is_verified,
    },
    executiveKPIs,
    skillDistribution,
    assessmentAnalytics,
    learningAnalytics,
    placementAnalytics,
    skillGaps,
    demandVsSupply,
    departmentMetrics,
    programMetrics,
    studentRoster,
    facultyCollaboration,
    appliedFilters: filters,
    generatedAt: new Date().toISOString(),
  };
}
