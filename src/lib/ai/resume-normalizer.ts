import {
  MAX_RESUME_CHUNK_CHARS,
  MAX_RESUME_AI_CHUNKS,
} from "./config";
import type { RawAIResumeAnalysisResult, ResumeCandidateSkill } from "./schemas/resume";
import type { SkillLevel } from "@/types/domain";

export interface ResumeSection {
  title: string;
  content: string;
  category: "core" | "secondary" | "general";
}

const PROFICIENCY_RANK: Record<SkillLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

const SECTION_HEADER_PATTERNS = [
  { name: "Clinical & Work Experience", regex: /^(?:clinical\s+experience|work\s+experience|professional\s+experience|employment\s+history|clinical\s+practice|residency|internships?)\b/i, category: "core" as const },
  { name: "Skills & Competencies", regex: /^(?:skills\s*(?:&|and)?\s*competencies|core\s+competencies|clinical\s+skills|technical\s+skills|key\s+skills|domain\s+skills|areas\s+of\s+expertise|competencies)\b/i, category: "core" as const },
  { name: "Projects & Clinical Studies", regex: /^(?:projects|clinical\s+projects|research\s+projects|academic\s+projects|case\s+studies)\b/i, category: "core" as const },
  { name: "Certifications & Licensure", regex: /^(?:certifications?|licenses?(?:\s*(?:&|and)?\s*registrations?)?|accreditations?|professional\s+affiliations?|cme\s+credits?)\b/i, category: "core" as const },
  { name: "Education & Qualifications", regex: /^(?:education|academic\s+background|qualifications|degrees?|educational\s+history)\b/i, category: "core" as const },
  { name: "Research & Publications", regex: /^(?:research(?:\s*(?:&|and)?\s*publications?)?|publications|presentations|journal\s+articles|conference\s+papers?|patents?)\b/i, category: "core" as const },
  { name: "Summary & Profile", regex: /^(?:professional\s+summary|executive\s+summary|career\s+objective|profile|about\s+me|summary)\b/i, category: "secondary" as const },
  { name: "Training & Workshops", regex: /^(?:training(?:\s*(?:&|and)?\s*workshops?)?|workshops|fellowships?|specialized\s+training)\b/i, category: "secondary" as const },
  { name: "Achievements & Awards", regex: /^(?:achievements?|awards?(?:\s*(?:&|and)?\s*honors?)?|honors?|recognitions?)\b/i, category: "secondary" as const },
  { name: "Languages & Others", regex: /^(?:languages?|volunteer\s+work|interests?|additional\s+information)\b/i, category: "general" as const },
];

/**
 * Pure, deterministic text normalizer for extracted resume content.
 * Cleans PDF/DOCX artifacts, repeated footers, excessive whitespace, and duplicate lines
 * while strictly preserving all meaningful content and structure.
 */
export function normalizeResumeText(rawText: string): string {
  if (!rawText || rawText.trim() === "") {
    return "";
  }

  let text = rawText;

  // 1. Remove non-printable control characters (keep \n and \t)
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // 2. Remove common PDF header/footer artifacts and page number stamps
  // e.g. "Page 1 of 4", "--- Page 2 ---", "Page 3 / 5", "Doc ID: 12345"
  text = text.replace(/^[ \t]*(?:page\s+\d+\s*(?:of|\/|-)\s*\d+|[-=_*~]{3,}\s*page\s+\d+\s*[-=_*~]{3,}|page\s+\d+)[ \t]*$/gim, "");

  // 3. Remove horizontal rule line artifacts
  text = text.replace(/^[ \t]*[-=_*~]{4,}[ \t]*$/gm, "");

  // 4. Split into lines to normalize repeated lines and spaces
  const rawLines = text.split(/\r?\n/);
  const cleanedLines: string[] = [];
  let lastLine = "";

  for (const rawLine of rawLines) {
    const trimmed = rawLine.replace(/[ \t]+/g, " ").trim();

    if (!trimmed) {
      if (cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1] !== "") {
        cleanedLines.push("");
      }
      lastLine = "";
      continue;
    }

    // Skip immediate duplicate lines (common multi-column extraction artifact)
    if (trimmed === lastLine && trimmed.length > 5) {
      continue;
    }

    cleanedLines.push(trimmed);
    lastLine = trimmed;
  }

  // 5. Reassemble and collapse 3+ newlines to max 2 newlines
  return cleanedLines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Splits normalized resume text into logical sections based on recognizable resume headings.
 */
export function splitResumeIntoSections(normalizedText: string): ResumeSection[] {
  if (!normalizedText) return [];

  const lines = normalizedText.split("\n");
  const sections: ResumeSection[] = [];

  let currentTitle = "Header / General";
  let currentCategory: "core" | "secondary" | "general" = "general";
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Check if line matches a known section header
    let matchedHeader: { name: string; category: "core" | "secondary" | "general" } | null = null;

    if (trimmed.length > 0 && trimmed.length <= 60 && !trimmed.endsWith(".")) {
      for (const pattern of SECTION_HEADER_PATTERNS) {
        if (pattern.regex.test(trimmed)) {
          matchedHeader = pattern;
          break;
        }
      }
    }

    if (matchedHeader) {
      if (currentLines.length > 0) {
        sections.push({
          title: currentTitle,
          content: currentLines.join("\n").trim(),
          category: currentCategory,
        });
        currentLines = [];
      }
      currentTitle = matchedHeader.name;
      currentCategory = matchedHeader.category;
    } else {
      currentLines.push(line);
    }
  }

  if (currentLines.length > 0) {
    sections.push({
      title: currentTitle,
      content: currentLines.join("\n").trim(),
      category: currentCategory,
    });
  }

  return sections.filter((s) => s.content.length > 0);
}

/**
 * Chunks normalized resume text into bounded sections preserving source order and section integrity.
 * Guarantees chunk count <= maxChunks (default 3) and individual chunk size <= maxChunkSize.
 */
export function chunkResumeText(
  normalizedText: string,
  maxChunkSize: number = MAX_RESUME_CHUNK_CHARS,
  maxChunks: number = MAX_RESUME_AI_CHUNKS
): string[] {
  if (!normalizedText) return [];

  if (normalizedText.length <= maxChunkSize) {
    return [normalizedText];
  }

  const sections = splitResumeIntoSections(normalizedText);

  // Flatten all sections into blocks guaranteed to be <= maxChunkSize
  const blocks: string[] = [];

  for (const section of sections) {
    const header = `=== SECTION: ${section.title} ===\n`;
    const fullSection = `${header}${section.content}`;

    if (fullSection.length <= maxChunkSize) {
      blocks.push(fullSection);
    } else {
      const allowedContentSize = Math.max(1000, maxChunkSize - header.length - 20);
      const subBlocks = splitTextIntoBlocks(section.content, allowedContentSize);
      for (let i = 0; i < subBlocks.length; i++) {
        blocks.push(`${header}(Part ${i + 1})\n${subBlocks[i]}`);
      }
    }
  }

  // If no sections were identified, split the entire text into blocks
  if (blocks.length === 0) {
    return splitTextIntoBlocks(normalizedText, maxChunkSize).slice(0, maxChunks);
  }

  // Pack blocks into bounded chunks
  const chunks: string[] = [];
  let currentChunk = "";

  for (const block of blocks) {
    if (!currentChunk) {
      currentChunk = block;
      continue;
    }

    if (currentChunk.length + block.length + 2 <= maxChunkSize) {
      currentChunk += `\n\n${block}`;
    } else {
      chunks.push(currentChunk.trim());
      currentChunk = block;

      if (chunks.length === maxChunks - 1) {
        break;
      }
    }
  }

  if (currentChunk && chunks.length < maxChunks) {
    chunks.push(currentChunk.trim());
  }

  return chunks.slice(0, maxChunks);
}

/**
 * Splits arbitrary text into sub-blocks each guaranteed to be <= maxBlockSize.
 */
function splitTextIntoBlocks(text: string, maxBlockSize: number): string[] {
  if (text.length <= maxBlockSize) {
    return [text];
  }

  const paragraphs = text.split("\n\n");
  const blocks: string[] = [];
  let current = "";

  for (const p of paragraphs) {
    if (p.length > maxBlockSize) {
      if (current) {
        blocks.push(current.trim());
        current = "";
      }
      const sentences = p.split(/(?<=[.!?])\s+/);
      let sentenceBlock = "";
      for (const s of sentences) {
        if (!sentenceBlock) {
          sentenceBlock = s;
        } else if (sentenceBlock.length + s.length + 1 <= maxBlockSize) {
          sentenceBlock += ` ${s}`;
        } else {
          blocks.push(sentenceBlock.trim());
          sentenceBlock = s;
        }
      }
      if (sentenceBlock) {
        blocks.push(sentenceBlock.trim());
      }
      continue;
    }

    if (!current) {
      current = p;
    } else if (current.length + p.length + 2 <= maxBlockSize) {
      current += `\n\n${p}`;
    } else {
      blocks.push(current.trim());
      current = p;
    }
  }

  if (current) {
    blocks.push(current.trim());
  }

  return blocks;
}

/**
 * Deterministically merges multiple ResumeAnalysisResult objects from chunked processing.
 * Deduplicates skills, keeps highest confidence & proficiency, combines evidence, and preserves all unique roles/projects.
 */
export function mergeResumeAnalysisResults(
  results: RawAIResumeAnalysisResult[]
): RawAIResumeAnalysisResult {
  if (results.length === 0) {
    return {
      candidate_skills: [],
      suggested_roles: [],
      experience_summary: "",
      project_summaries: [],
      certification_summaries: [],
      unmapped_terms: [],
    };
  }

  if (results.length === 1 && results[0]) {
    return results[0];
  }

  // 1. Merge and deduplicate candidate skills
  const skillMap = new Map<string, ResumeCandidateSkill>();

  for (const res of results) {
    for (const skill of res.candidate_skills) {
      const key = skill.canonical_skill_id.toLowerCase().trim();
      const existing = skillMap.get(key);

      if (!existing) {
        skillMap.set(key, { ...skill });
      } else {
        // Pick highest proficiency
        const currentProfRank = PROFICIENCY_RANK[existing.estimated_proficiency as SkillLevel] || 1;
        const newProfRank = PROFICIENCY_RANK[skill.estimated_proficiency as SkillLevel] || 1;
        const highestProficiency = newProfRank > currentProfRank ? skill.estimated_proficiency : existing.estimated_proficiency;

        // Pick highest confidence
        const highestConfidence = Math.max(existing.confidence, skill.confidence);

        // Combine evidence phrases deterministically without duplication
        let combinedEvidence = existing.evidence_phrase;
        if (
          skill.evidence_phrase &&
          !existing.evidence_phrase.includes(skill.evidence_phrase)
        ) {
          combinedEvidence = `${existing.evidence_phrase}; ${skill.evidence_phrase}`.slice(0, 500);
        }

        skillMap.set(key, {
          canonical_skill_id: existing.canonical_skill_id,
          canonical_skill_name: existing.canonical_skill_name,
          estimated_proficiency: highestProficiency,
          confidence: highestConfidence,
          evidence_phrase: combinedEvidence,
        });
      }
    }
  }

  // 2. Merge and deduplicate suggested roles
  const roleMap = new Map<string, { role_id: string; role_title: string; reason: string }>();

  for (const res of results) {
    for (const role of res.suggested_roles) {
      const key = (role.role_id || role.role_title).toLowerCase().trim();
      const existing = roleMap.get(key);

      if (!existing) {
        roleMap.set(key, { ...role });
      } else if (!existing.reason.includes(role.reason)) {
        existing.reason = `${existing.reason} ${role.reason}`.trim();
      }
    }
  }

  // 3. Merge experience summaries
  const expSentences = new Set<string>();
  for (const res of results) {
    if (res.experience_summary) {
      const sentences = res.experience_summary
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      for (const s of sentences) {
        expSentences.add(s);
      }
    }
  }
  const mergedExperienceSummary = Array.from(expSentences).join(" ");

  // 4. Merge project summaries (deduplicated)
  const projectSet = new Set<string>();
  for (const res of results) {
    for (const p of res.project_summaries) {
      if (p && p.trim()) {
        projectSet.add(p.trim());
      }
    }
  }

  // 5. Merge certification summaries (deduplicated)
  const certSet = new Set<string>();
  for (const res of results) {
    for (const c of res.certification_summaries) {
      if (c && c.trim()) {
        certSet.add(c.trim());
      }
    }
  }

  // 6. Merge unmapped terms (deduplicated)
  const unmappedSet = new Set<string>();
  for (const res of results) {
    for (const term of res.unmapped_terms) {
      if (term && term.trim()) {
        unmappedSet.add(term.trim());
      }
    }
  }

  return {
    candidate_skills: Array.from(skillMap.values()),
    suggested_roles: Array.from(roleMap.values()).slice(0, 4),
    experience_summary: mergedExperienceSummary,
    project_summaries: Array.from(projectSet),
    certification_summaries: Array.from(certSet),
    unmapped_terms: Array.from(unmappedSet),
  };
}
