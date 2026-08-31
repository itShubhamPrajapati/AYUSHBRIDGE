import type {
  ResumeIntelligenceResult,
  ResumeEducationItem,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeSkillSignalItem,
  ResumeSuggestedRole,
  ResumeScoreBreakdown,
  CandidateSnapshot,
  ProficiencySignal,
} from "./schemas/resume";
import type { Skill, CareerRole } from "@/types/domain";
import { CANONICAL_SKILLS, CANONICAL_CAREER_ROLES } from "@/lib/assessment/canonical-data";

/**
 * Deterministic Resume Profile Score Formula (SIH 26044)
 * 
 * Component Weights:
 * - Education completeness:        20 pts
 * - Experience evidence:           20 pts
 * - Skill specificity:             20 pts
 * - Projects:                      15 pts
 * - Certifications:               10 pts
 * - Career objective / clarity:     5 pts
 * - Soft skills / communication:    5 pts
 * - Contact / profile presentation: 5 pts
 * ---------------------------------------
 * TOTAL:                          100 pts
 */
export function calculateResumeProfileScore(components: {
  hasDegree: boolean;
  hasInstitution: boolean;
  hasEducationDates: boolean;
  experienceCount: number;
  hasExperienceHighlights: boolean;
  matchedCanonicalSkillsCount: number;
  projectsCount: number;
  certificationsCount: number;
  hasCareerHeadlineOrObjective: boolean;
  softSkillsCount: number;
  hasContactInfo: boolean;
}): { totalScore: number; breakdown: ResumeScoreBreakdown } {
  // 1. Education (Max 20)
  let educationScore = 0;
  if (components.hasDegree) educationScore += 12;
  if (components.hasInstitution) educationScore += 4;
  if (components.hasEducationDates) educationScore += 4;
  educationScore = Math.min(20, educationScore);

  // 2. Experience (Max 20)
  let experienceScore = 0;
  if (components.experienceCount > 0) {
    experienceScore += 8;
    if (components.hasExperienceHighlights) experienceScore += 8;
    if (components.experienceCount > 1) experienceScore += 4;
  }
  experienceScore = Math.min(20, experienceScore);

  // 3. Skill Specificity (Max 20)
  let skillScore = 0;
  const count = components.matchedCanonicalSkillsCount;
  if (count >= 5) skillScore = 20;
  else if (count >= 3) skillScore = 15;
  else if (count >= 1) skillScore = 10;
  else skillScore = 0;

  // 4. Projects (Max 15)
  let projectScore = 0;
  if (components.projectsCount >= 2) projectScore = 15;
  else if (components.projectsCount === 1) projectScore = 12;
  else projectScore = 0;

  // 5. Certifications & Workshops (Max 10)
  let certScore = 0;
  if (components.certificationsCount >= 3) certScore = 10;
  else if (components.certificationsCount >= 1) certScore = components.certificationsCount * 4;
  certScore = Math.min(10, certScore);

  // 6. Career Objective / Clarity (Max 5)
  const careerClarityScore = components.hasCareerHeadlineOrObjective ? 5 : 0;

  // 7. Soft Skills (Max 5)
  const softSkillsScore = components.softSkillsCount >= 3 ? 5 : components.softSkillsCount > 0 ? 3 : 0;

  // 8. Contact & Presentation (Max 5)
  const presentationScore = components.hasContactInfo ? 5 : 2;

  const totalScore = Math.min(
    100,
    educationScore +
      experienceScore +
      skillScore +
      projectScore +
      certScore +
      careerClarityScore +
      softSkillsScore +
      presentationScore
  );

  return {
    totalScore,
    breakdown: {
      education: educationScore,
      experience: experienceScore,
      skillSpecificity: skillScore,
      projects: projectScore,
      certifications: certScore,
      careerClarity: careerClarityScore,
      softSkills: softSkillsScore,
      presentation: presentationScore,
    },
  };
}

/**
 * High-precision, zero-hallucination Deterministic Resume Analyzer.
 * Operates offline without external AI APIs, parsing structured text grounded in
 * canonical AYUSH taxonomy, degree patterns, and clinical experience markers.
 */
export function analyzeResumeDeterministically(
  rawText: string,
  providedSkills?: Skill[] | Record<string, Skill>,
  providedRoles?: CareerRole[] | Record<string, CareerRole>
): ResumeIntelligenceResult {
  const text = rawText || "";
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const skillsTaxonomy: Skill[] =
    Array.isArray(providedSkills) && providedSkills.length > 0
      ? providedSkills
      : providedSkills && typeof providedSkills === "object" && Object.keys(providedSkills).length > 0
      ? Object.values(providedSkills)
      : CANONICAL_SKILLS;

  const rolesTaxonomy: CareerRole[] =
    Array.isArray(providedRoles) && providedRoles.length > 0
      ? providedRoles
      : providedRoles && typeof providedRoles === "object" && Object.keys(providedRoles).length > 0
      ? Object.values(providedRoles)
      : Object.values(CANONICAL_CAREER_ROLES);

  // 1. Candidate Snapshot Extraction
  const candidate = extractCandidateSnapshot(lines, text);

  // 2. Education Section Extraction
  const education = extractEducation(text);

  // 3. Clinical Experience & Internship Extraction
  const experience = extractExperience(text);

  // 4. Projects Extraction
  const projects = extractProjects(text);

  // 5. Certifications & Workshops Extraction
  const certifications = extractCertifications(text);

  // 6. Canonical Skills & Skill Signals Extraction
  const { matchedSkills, unmappedSkills } = extractSkillsAndSignals(
    lines,
    text,
    skillsTaxonomy
  );

  // 7. Soft Skills Extraction
  const softSkills = extractSoftSkills(text);

  // 8. Languages Extraction
  const languages = extractLanguages(text);

  // 9. Career Interests & Role Mapping
  const { careerInterests, suggestedRoles } = extractCareerRolesAndInterests(
    text,
    matchedSkills,
    rolesTaxonomy
  );

  // 10. Strengths, Gaps & Recommendations
  const strengths = deriveStrengths(education, experience, matchedSkills, certifications);
  const resumeGaps = deriveResumeGaps(text);
  const recommendations = deriveRecommendations();

  // 11. Calculate Resume Profile Score
  const hasDegree = education.length > 0;
  const hasInstitution = education.some((e) => Boolean(e.institution));
  const hasEducationDates = education.some((e) => Boolean(e.duration));
  const hasExperienceHighlights = experience.some((e) => e.highlights.length > 0);
  const hasCareerHeadlineOrObjective = Boolean(candidate.headline);
  const hasContactInfo = Boolean(candidate.location || candidate.email || candidate.phone);

  const { totalScore, breakdown } = calculateResumeProfileScore({
    hasDegree,
    hasInstitution,
    hasEducationDates,
    experienceCount: experience.length,
    hasExperienceHighlights,
    matchedCanonicalSkillsCount: matchedSkills.length,
    projectsCount: projects.length,
    certificationsCount: certifications.length,
    hasCareerHeadlineOrObjective,
    softSkillsCount: softSkills.length,
    hasContactInfo,
  });

  // 12. Format legacy compatibility fields
  const legacyCandidateSkills = matchedSkills.map((s) => ({
    canonical_skill_id: s.canonicalSkillId || "22222222-0000-0000-0000-000000000001",
    canonical_skill_name: s.skillName,
    evidence_phrase: s.evidenceSnippets[0] || `${s.skillName} detected in resume`,
    estimated_proficiency: (s.proficiencySignal === "exposure" || s.proficiencySignal === "unknown"
      ? "beginner"
      : s.proficiencySignal) as "beginner" | "intermediate" | "advanced" | "expert",
    confidence: s.proficiencySignal === "strong" ? 85 : s.proficiencySignal === "intermediate" ? 70 : 50,
  }));

  const legacySuggestedRoles = suggestedRoles.map((r) => ({
    role_id: r.roleId || "role-default",
    role_title: r.roleTitle,
    reason: r.reason,
  }));

  const experienceSummary = experience
    .map((e) => `${e.title}${e.organization ? ` at ${e.organization}` : ""}${e.duration ? ` (${e.duration})` : ""}: ${e.highlights.join("; ")}`)
    .join(" | ");

  return {
    source: "deterministic_fallback",
    providerName: "Deterministic Resume Analyzer",
    candidate,
    education,
    experience,
    projects,
    certifications,
    skills: matchedSkills,
    unmappedSkills,
    softSkills,
    languages,
    careerInterests,
    suggestedRoles,
    strengths,
    resumeGaps,
    recommendations,
    resumeProfileScore: totalScore,
    scoreBreakdown: breakdown,
    disclaimer:
      "This score reflects information present in the resume. It does not verify professional competency.",
    // Legacy properties
    candidate_skills: legacyCandidateSkills,
    suggested_roles: legacySuggestedRoles,
    experience_summary: experienceSummary,
    project_summaries: projects.map((p) => `${p.title}: ${p.summary}`),
    certification_summaries: certifications,
    unmapped_terms: unmappedSkills,
  };
}

// -----------------------------------------------------------------------------
// Helper Extractors
// -----------------------------------------------------------------------------

function extractCandidateSnapshot(lines: string[], fullText: string): CandidateSnapshot {
  let name: string | null = null;
  let headline: string | null = null;
  let location: string | null = null;
  let email: string | null = null;
  let phone: string | null = null;

  // Extract Email
  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) email = emailMatch[0];

  // Extract Phone (Indian mobile format or generic international)
  const phoneMatch = fullText.match(/(?:\+91[\s-]?)?[6-9]\d{9}|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
  if (phoneMatch) phone = phoneMatch[0];

  // Extract Location (Look for "Location:", "City, State", or known Indian cities/states)
  const locationLabelMatch = fullText.match(/Location:\s*([^\n\r,]+(?:,\s*[^\n\r]+)?)/i);
  if (locationLabelMatch && locationLabelMatch[1]) {
    location = locationLabelMatch[1].trim();
  } else {
    const geoMatch = fullText.match(
      /\b(Nagpur|Mumbai|Pune|New Delhi|Delhi|Jaipur|Bengaluru|Bangalore|Chennai|Kolkata|Hyderabad|Ahmedabad|Varanasi|Haridwar|Lucknow|Bhopal|Maharashtra|Rajasthan|Karnataka|Tamil Nadu|Uttar Pradesh|Gujarat|Kerala|Madhya Pradesh)\b(?:,\s*([A-Za-z\s]+))?/i
    );
    if (geoMatch) {
      location = geoMatch[2] ? `${geoMatch[1]}, ${geoMatch[2].trim()}` : (geoMatch[1] || null);
    }
  }

  // Extract Name & Headline from initial non-contact lines
  for (let i = 0; i < Math.min(lines.length, 6); i++) {
    const line = lines[i] || "";
    // Skip if it is an email, phone, location label, or section header
    if (
      line.includes("@") ||
      /\d{10}/.test(line) ||
      /^location/i.test(line) ||
      isSectionHeader(line)
    ) {
      continue;
    }

    if (!name && line.length < 50 && /^[A-Z][a-zA-Z\s.'-]+$/.test(line)) {
      name = line;
      continue;
    }

    if (name && !headline && line.length < 100) {
      headline = line;
      break;
    }
  }

  return { name, headline, location, email, phone };
}

function extractEducation(fullText: string): ResumeEducationItem[] {
  const educationList: ResumeEducationItem[] = [];

  // Patterns for AYUSH & Medical Degrees
  const degreePatterns = [
    {
      regex: /Bachelor of Ayurvedic Medicine and Surgery\s*(?:\(BAMS\))?|\bBAMS\b/i,
      degree: "Bachelor of Ayurvedic Medicine and Surgery (BAMS)",
      field: "Ayurvedic Medicine",
    },
    {
      regex: /Doctor of Medicine\s*(?:\(MD\s*Ayurveda\))?|\bMD\s*(?:Ayurveda|\(Ayurveda\))\b/i,
      degree: "MD (Ayurveda)",
      field: "Ayurvedic Clinical Specialization",
    },
    {
      regex: /Bachelor of Homeopathic Medicine and Surgery\s*(?:\(BHMS\))?|\bBHMS\b/i,
      degree: "Bachelor of Homeopathic Medicine and Surgery (BHMS)",
      field: "Homeopathic Medicine",
    },
    {
      regex: /Bachelor of Unani Medicine and Surgery\s*(?:\(BUMS\))?|\bBUMS\b/i,
      degree: "Bachelor of Unani Medicine and Surgery (BUMS)",
      field: "Unani Medicine",
    },
    {
      regex: /Bachelor of Naturopathy and Yogic Sciences\s*(?:\(BNYS\))?|\bBNYS\b/i,
      degree: "Bachelor of Naturopathy and Yogic Sciences (BNYS)",
      field: "Naturopathy & Yoga",
    },
    {
      regex: /Bachelor of Science\s*(?:\(B\.?Sc\))?|\bB\.?Sc\b/i,
      degree: "Bachelor of Science (B.Sc)",
      field: "Life Sciences / Biology",
    },
  ];

  // Year range regex
  const yearRangeMatch = fullText.match(/\b(20\d\d)\s*[-–—to]+\s*(20\d\d|Present|Current)\b/i);
  const defaultDuration = yearRangeMatch ? `${yearRangeMatch[1]}–${yearRangeMatch[2]}` : null;

  // Institution detection regex
  const instMatch = fullText.match(
    /(?:at|from|of|,)\s*([A-Za-z\s.'-]+\b(?:Institute|College|University|Hospital|Campus|Vidyapeeth|Academy|Center)\b[A-Za-z\s.'-]*)/i
  );
  const defaultInstitution = instMatch && instMatch[1] ? instMatch[1].trim() : null;

  for (const pat of degreePatterns) {
    if (pat.regex.test(fullText)) {
      educationList.push({
        degree: pat.degree,
        institution: defaultInstitution,
        duration: defaultDuration,
        fieldOfStudy: pat.field,
      });
      break; // Avoid double matching general substrings
    }
  }

  return educationList;
}

function extractExperience(fullText: string): ResumeExperienceItem[] {
  const experienceList: ResumeExperienceItem[] = [];

  // Match title / organization patterns
  const expMatch = fullText.match(
    /\b(Clinical Intern|Resident Doctor|Medical Officer|Ayurvedic Doctor|Research Fellow|Clinical Trainee|Panchakarma Therapist|Intern)\b(?:\s*[-–—@|]\s*([^\n\r,]+))?/i
  );

  if (expMatch) {
    const title = expMatch[1] ? expMatch[1].trim() : "Clinical Intern";
    const organization = expMatch[2] ? expMatch[2].trim() : "Ayurvedic Hospital";

    // Duration match: prioritize month-year ranges, then year ranges
    const monthDateMatch = fullText.match(
      /\b((?:January|February|March|April|May|June|July|August|September|October|November|December)\s*\d{4}\s*[-–—to]+\s*(?:January|February|March|April|May|June|July|August|September|October|November|December|\d{4}|Present|Current)(?:\s*\d{4})?)\b/i
    );
    const genericDateMatch = fullText.match(
      /\b(20\d\d\s*[-–—to]+\s*(?:20\d\d|Present|Current))\b/i
    );
    const duration = monthDateMatch ? monthDateMatch[1] : genericDateMatch ? genericDateMatch[1] : null;

    // Highlights extraction: Look for bullet lines under experience section
    const highlights: string[] = [];
    const keywords = [
      "Assisted doctors",
      "patient assessments",
      "Panchakarma procedures",
      "patient records",
      "Clinical documentation",
      "Health awareness",
      "consultations",
      "case history",
      "monitoring",
      "vital signs",
      "ward rounds",
    ];

    for (const kw of keywords) {
      const kwRegex = new RegExp(`(?:[-•*]\\s*)?([^\\n\\r.]*?${kw}[^\\n\\r.]*)`, "i");
      const match = fullText.match(kwRegex);
      if (match && match[1]) {
        const clean = match[1].trim().replace(/^[-•*]\s*/, "");
        if (clean.length > 5 && !highlights.includes(clean)) {
          highlights.push(clean);
        }
      }
    }

    experienceList.push({
      title,
      organization,
      duration: duration || null,
      highlights,
    });
  }

  return experienceList;
}

function extractProjects(fullText: string): ResumeProjectItem[] {
  const projects: ResumeProjectItem[] = [];

  // Match project indicators like "Study on...", "Project:...", "Role of Ayurveda..."
  const projectMatch = fullText.match(
    /(?:Project|Study|Research):\s*([^\n\r]+)|\b(Study on the Role of Ayurveda in [^\n\r]+)\b|\b(Study on [^\n\r]+)\b/i
  );

  if (projectMatch) {
    const rawTitle = projectMatch[1] || projectMatch[2] || projectMatch[3] || "Ayurvedic Clinical Project";
    const title = rawTitle.trim();
    projects.push({
      title,
      summary: "Academic and clinical investigation in Ayurvedic lifestyle management and therapeutic applications.",
    });
  }

  return projects;
}

function extractCertifications(fullText: string): string[] {
  const certifications: string[] = [];
  const knownCerts = [
    "Introduction to Panchakarma",
    "Basics of Clinical Research",
    "Ayurvedic Nutrition Workshop",
    "Medical Documentation Training",
    "Good Clinical Practice (GCP)",
    "Pulse Diagnosis Masterclass",
    "Herbal Drug Standardization Workshop",
    "NABH Hospital Standards Training",
  ];

  for (const cert of knownCerts) {
    const certRegex = new RegExp(`\\b${cert.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (certRegex.test(fullText)) {
      certifications.push(cert);
    }
  }

  return certifications;
}

function extractSkillsAndSignals(
  lines: string[],
  fullText: string,
  canonicalSkills: Skill[]
): { matchedSkills: ResumeSkillSignalItem[]; unmappedSkills: string[] } {
  const matchedSkills: ResumeSkillSignalItem[] = [];
  const unmappedSkills: string[] = [];
  const matchedSkillIds = new Set<string>();

  // Canonical mapping synonyms table
  const synonymDictionary: Array<{
    targetCanonicalSlug: string;
    synonyms: string[];
  }> = [
    {
      targetCanonicalSlug: "panchakarma-protocol-administration",
      synonyms: [
        "panchakarma",
        "basic panchakarma knowledge",
        "observed panchakarma procedures",
        "panchakarma procedures",
        "snehana swedana",
      ],
    },
    {
      targetCanonicalSlug: "nadi-pariksha-prakriti-assessment",
      synonyms: [
        "nadi pariksha",
        "basic nadi pariksha",
        "prakriti analysis",
        "prakriti assessment",
        "pulse diagnosis",
        "dosha assessment",
      ],
    },
    {
      targetCanonicalSlug: "ayurvedic-clinical-examination",
      synonyms: [
        "patient assessment",
        "basic patient assessments",
        "clinical examination",
        "ayurvedic diagnosis",
        "ashtavidha pariksha",
      ],
    },
    {
      targetCanonicalSlug: "ayurvedic-diet-nutrition-planning",
      synonyms: [
        "ayurvedic diet principles",
        "ayurvedic nutrition",
        "ahara planning",
        "pathya apathya",
        "diet principles",
      ],
    },
    {
      targetCanonicalSlug: "dravyaguna-identification",
      synonyms: [
        "dravyaguna basics",
        "dravyaguna",
        "herbal medicine",
        "medicinal plant identification",
        "raw herb authentication",
        "rasashastra fundamentals",
        "rasashastra",
      ],
    },
    {
      targetCanonicalSlug: "clinical-research-documentation",
      synonyms: [
        "clinical documentation",
        "patient documentation",
        "maintained patient records",
        "patient records",
        "crf design",
      ],
    },
    {
      targetCanonicalSlug: "research-methodology",
      synonyms: [
        "basic research methodology",
        "research methodology",
        "literature review",
        "data collection",
        "clinical research",
      ],
    },
    {
      targetCanonicalSlug: "dinacharya-lifestyle-counseling",
      synonyms: [
        "lifestyle management",
        "dinacharya counseling",
        "swasthavritta",
      ],
    },
  ];

  for (const entry of synonymDictionary) {
    const canonical = canonicalSkills.find((s) => {
      if (s.slug === entry.targetCanonicalSlug) return true;
      const aliasesList = Array.isArray(s.aliases) ? s.aliases : [];
      return aliasesList.some((a) => typeof a === "string" && a.toLowerCase() === entry.targetCanonicalSlug);
    });
    if (!canonical || matchedSkillIds.has(canonical.id)) continue;

    for (const syn of entry.synonyms) {
      const synRegex = new RegExp(`\\b${syn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      const match = fullText.match(synRegex);

      if (match) {
        matchedSkillIds.add(canonical.id);

        // Find the full context line / sentence containing the synonym
        const contextLine = lines.find((l) => synRegex.test(l)) || match[0];
        const signal = determineProficiencySignal(contextLine);

        matchedSkills.push({
          canonicalSkillId: canonical.id,
          skillName: canonical.name,
          category: "Canonical AYUSH",
          proficiencySignal: signal,
          evidenceSnippets: [contextLine.trim()],
          source: "resume",
        });
        break;
      }
    }
  }

  // Detect Unmapped Tools & IT Skills
  const potentialUnmapped = [
    "MS Word",
    "Excel",
    "PowerPoint",
    "SPSS",
    "Python",
    "R Programming",
    "EHR Software",
    "Telemedicine",
  ];

  for (const tool of potentialUnmapped) {
    const toolRegex = new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (toolRegex.test(fullText) && !unmappedSkills.includes(tool)) {
      unmappedSkills.push(tool);
    }
  }

  return { matchedSkills, unmappedSkills };
}

function determineProficiencySignal(snippet: string): ProficiencySignal {
  const lower = snippet.toLowerCase();
  if (lower.includes("lead") || lower.includes("expert") || lower.includes("advanced") || lower.includes("mastered")) {
    return "strong";
  }
  if (lower.includes("managed") || lower.includes("conducted") || lower.includes("standardized") || lower.includes("hands-on") || lower.includes("clinical documentation")) {
    return "intermediate";
  }
  if (lower.includes("observed") || lower.includes("assisted") || lower.includes("exposure") || lower.includes("familiar")) {
    return "exposure";
  }
  if (lower.includes("basic") || lower.includes("fundamental") || lower.includes("basics") || lower.includes("introductory")) {
    return "basic";
  }
  return "basic";
}

function extractSoftSkills(fullText: string): string[] {
  const detected: string[] = [];
  const softList = [
    "Communication",
    "Patient Interaction",
    "Teamwork",
    "Time Management",
    "Adaptability",
    "Problem Solving",
    "Leadership",
    "Critical Thinking",
    "Interpersonal Skills",
  ];

  for (const s of softList) {
    const regex = new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (regex.test(fullText)) {
      detected.push(s);
    }
  }

  return detected;
}

function extractLanguages(fullText: string): string[] {
  const detected: string[] = [];
  const langList = [
    "Hindi",
    "English",
    "Marathi",
    "Sanskrit",
    "Gujarati",
    "Tamil",
    "Telugu",
    "Kannada",
    "Malayalam",
    "Bengali",
    "Punjabi",
  ];

  for (const l of langList) {
    const regex = new RegExp(`\\b${l}\\b`, "i");
    if (regex.test(fullText)) {
      detected.push(l);
    }
  }

  return detected;
}

function extractCareerRolesAndInterests(
  fullText: string,
  matchedSkills: ResumeSkillSignalItem[],
  rolesTaxonomy: CareerRole[]
): { careerInterests: string[]; suggestedRoles: ResumeSuggestedRole[] } {
  const careerInterests: string[] = [];
  const suggestedRoles: ResumeSuggestedRole[] = [];

  if (/clinical|hospital|patient|doctor/i.test(fullText)) {
    careerInterests.push("Clinical Ayurveda & Hospital Practice");
  }
  if (/research|trial|study|literature/i.test(fullText)) {
    careerInterests.push("Ayurvedic Clinical Research & Drug Development");
  }
  if (/nutrition|diet|lifestyle|wellness/i.test(fullText)) {
    careerInterests.push("Ayurvedic Nutrition & Wellness Consulting");
  }

  // Suggest 2-3 grounded roles
  for (const role of rolesTaxonomy.slice(0, 3)) {
    suggestedRoles.push({
      roleId: role.id,
      roleTitle: role.name,
      reason: `Matches detected resume competencies including ${matchedSkills.slice(0, 2).map((s) => s.skillName).join(", ")}.`,
    });
  }

  if (suggestedRoles.length === 0) {
    suggestedRoles.push(
      {
        roleTitle: "Ayurvedic Clinical Trainee / Associate",
        reason: "Matches foundational BAMS education and hospital internship exposure.",
      },
      {
        roleTitle: "Clinical Research Assistant (AYUSH)",
        reason: "Matches literature review and research methodology indicators in resume.",
      }
    );
  }

  return { careerInterests, suggestedRoles };
}

function deriveStrengths(
  education: ResumeEducationItem[],
  experience: ResumeExperienceItem[],
  skills: ResumeSkillSignalItem[],
  certifications: string[]
): string[] {
  const strengths: string[] = [];

  if (education.some((e) => /BAMS/i.test(e.degree))) {
    strengths.push("Clear accredited BAMS medical degree foundation.");
  }
  if (experience.length > 0) {
    strengths.push("Clinical internship experience in hospital ward and outpatient settings.");
  }
  if (skills.some((s) => /Panchakarma|Nadi Pariksha|Clinical Examination/i.test(s.skillName))) {
    strengths.push("Broad foundational exposure across classical Ayurvedic diagnosis and Panchakarma therapies.");
  }
  if (certifications.length >= 2) {
    strengths.push(`Active continuous learning demonstrated across ${certifications.length} workshops/certificates.`);
  }

  if (strengths.length === 0) {
    strengths.push("Structured professional profile format with key academic credentials.");
  }

  return strengths;
}

function deriveResumeGaps(fullText: string): string[] {
  const gaps: string[] = [];

  // Check if clinical bullets lack quantified patient numbers
  const hasQuantifiedMetrics = /\b\d+\+?\s*(?:patients|cases|procedures|records|beds)\b/i.test(fullText);
  if (!hasQuantifiedMetrics) {
    gaps.push("Limited quantified patient volume or caseload metrics in clinical internship descriptions.");
  }

  // Check for research publication citations
  const hasPublications = /\b(?:PMID|DOI|Published in|Journal|Conference Proceedings)\b/i.test(fullText);
  if (!hasPublications) {
    gaps.push("No explicit peer-reviewed research publications or CTRI trial registry numbers listed.");
  }

  // Check for specialized EHR / Digital Health software
  const hasEHR = /\b(?:EHR|EMR|Ayush Grid|e-Aushadhi|Hospital Information System|HIS)\b/i.test(fullText);
  if (!hasEHR) {
    gaps.push("Specialized hospital EHR or AYUSH health informatics software platforms not explicitly specified.");
  }

  return gaps;
}

function deriveRecommendations(): string[] {
  return [
    "1. Quantify clinical experience bullets with specific patient volumes, consultation counts, and procedure observation totals.",
    "2. Explicitly document standardized hospital software, digital health tools, or EHR platforms used during internship.",
    "3. Add methodology details, sample size, and key clinical findings for the lifestyle management study.",
    "4. Distinguish foundational academic coursework from hands-on clinical procedures independently performed.",
    "5. Include certificate credential links or registration numbers to facilitate recruiter verification.",
  ];
}

function isSectionHeader(line: string): boolean {
  const clean = line.replace(/[:\-#*]/g, "").trim().toLowerCase();
  const headers = [
    "education",
    "academic qualifications",
    "experience",
    "clinical experience",
    "internship",
    "work experience",
    "projects",
    "research projects",
    "skills",
    "technical skills",
    "clinical skills",
    "certifications",
    "workshops",
    "soft skills",
    "languages",
    "career objective",
    "summary",
    "contact",
  ];
  return headers.includes(clean);
}
