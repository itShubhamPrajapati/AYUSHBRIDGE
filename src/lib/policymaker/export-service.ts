import type {
  PolicymakerExecutiveKPIs,
  SkillDemandSupplyItem,
  InstitutionBenchmarkRow,
} from "./policy-analytics-engine";

/**
 * Sanitized CSV Export Service for Policymakers
 * Guarantees zero PII exposure (no private phone numbers, raw transcripts, or recruiter private notes)
 */

export function generatePolicymakerCSV(params: {
  kpis: PolicymakerExecutiveKPIs;
  skills: SkillDemandSupplyItem[];
  institutions: InstitutionBenchmarkRow[];
}): string {
  const { kpis, skills, institutions } = params;
  const lines: string[] = [];

  // 1. Executive KPIs Section
  lines.push("# AYUSH SKILLBRIDGE - NATIONAL POLICYMAKER EXECUTIVE INTELLIGENCE REPORT");
  lines.push(`# Generated At: ${new Date().toISOString()}`);
  lines.push("");
  lines.push("## EXECUTIVE SYSTEM KPIS");
  lines.push("Metric,Value,Unit,Source Scope");
  lines.push(`Total Registered Active Students,${kpis.totalActiveStudents},Students,National Registry`);
  lines.push(`Verified Skill Coverage,${kpis.verifiedSkillCoveragePercent},%,student_skills + skill_evidence`);
  lines.push(`Assessment Completion Rate,${kpis.assessmentCompletionPercent},%,assessments + attempts`);
  lines.push(`Industry Learning Participation,${kpis.learningParticipationPercent},%,learning_enrollments`);
  lines.push(`Industry Learning Completion Rate,${kpis.learningCompletionPercent},%,learning_enrollments`);
  lines.push(`Internship Participation Rate,${kpis.internshipParticipationPercent},%,internship_participations`);
  lines.push(`Internship Completion Rate,${kpis.internshipCompletionPercent},%,internship_completion_records`);
  lines.push(`Placement Conversion Rate,${kpis.placementConversionPercent},%,student_applications`);
  lines.push(`Active Industry Opportunities,${kpis.activeIndustryOpportunitiesCount},Postings,opportunities`);
  lines.push(`Critical Skill Gaps Identified,${kpis.criticalSkillGapsCount},Competencies,demand-supply gap`);
  lines.push(`Active Faculty Collaboration Programs,${kpis.activeFacultyCollaborationsCount},Programs,collaboration_opportunities`);
  lines.push("");

  // 2. Skill Demand vs Qualified Supply Section
  lines.push("## NATIONAL AYUSH SKILL DEMAND VS STUDENT SUPPLY");
  lines.push("Skill Name,Domain,Industry Demand,Qualified Supply,Coverage %,Net Gap,Supply Tier,Learning Programs,Internship Postings");
  for (const s of skills) {
    lines.push(
      `"${s.skillName}","${s.domain}",${s.industryDemand},${s.qualifiedSupply},${s.coveragePercent}%,${s.gap},"${s.tier}",${s.learningProgramsCount},${s.internshipOpportunitiesCount}`
    );
  }
  lines.push("");

  // 3. Institution Benchmarking Section
  lines.push("## INSTITUTIONAL PERFORMANCE BENCHMARKING (AGGREGATED)");
  lines.push("Institution Name,Domain,Student Population,Verified Skill Coverage %,Assessment Completion %,Learning Participation %,Internship Participation %,Placement Conversion %,Faculty Collaborations");
  for (const inst of institutions) {
    lines.push(
      `"${inst.institutionName}","${inst.domain}",${inst.totalStudents},${inst.verifiedSkillCoveragePercent}%,${inst.assessmentCompletionPercent}%,${inst.learningParticipationPercent}%,${inst.internshipParticipationPercent}%,${inst.placementConversionPercent}%,${inst.facultyCollaborationCount}`
    );
  }

  return lines.join("\n");
}
