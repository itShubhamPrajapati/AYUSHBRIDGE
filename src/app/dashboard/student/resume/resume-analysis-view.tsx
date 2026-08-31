"use client";

import * as React from "react";
import Link from "next/link";
import {
  UploadCloud,
  Sparkles,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Layers,
  Award,
  BookOpen,
  Briefcase,
  Check,
  RefreshCw,
  Info,
  MapPin,
  GraduationCap,
  Globe2,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Cpu,
} from "lucide-react";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
  AyushHero,
} from "@/components/ayush";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
  analyzeResumeAction,
  acceptResumeSkillSuggestionAction,
} from "@/lib/ai/actions";
import type {
  ResumeIntelligenceResult,
  ResumeSkillSignalItem,
} from "@/lib/ai/schemas/resume";
import type { SkillLevel } from "@/types/domain";

export type UploadStage =
  | "idle"
  | "uploading"
  | "uploaded"
  | "extracting"
  | "analyzing"
  | "complete"
  | "error";

interface ResumeAnalysisViewProps {
  profileId?: string;
}

export function ResumeAnalysisView({ profileId: initialProfileId }: ResumeAnalysisViewProps) {
  const [profileId, setProfileId] = React.useState<string | null>(initialProfileId || null);
  const [file, setFile] = React.useState<File | null>(null);
  const [stage, setStage] = React.useState<UploadStage>("idle");
  const [analysisResult, setAnalysisResult] = React.useState<ResumeIntelligenceResult | null>(null);
  const [extractedChars, setExtractedChars] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [acceptedSkillIds, setAcceptedSkillIds] = React.useState<Set<string>>(new Set());
  const [acceptingSkillId, setAcceptingSkillId] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Client-side profile resolution fallback if not supplied via props
  React.useEffect(() => {
    if (!profileId) {
      const supabase = createClient();
      supabase.auth.getUser().then(async ({ data: { user } }) => {
        if (user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("auth_user_id", user.id)
            .maybeSingle();
          if (profile?.id) {
            setProfileId(profile.id);
          }
        }
      });
    }
  }, [profileId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setStage("idle");
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size === 0) {
      setError("EMPTY_FILE: The selected file is empty. Please select a valid document.");
      setFile(null);
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError("FILE_TOO_LARGE: File exceeds maximum allowed size of 5 MB.");
      setFile(null);
      return;
    }

    const lowerName = selected.name.toLowerCase();
    const validExt =
      lowerName.endsWith(".pdf") || lowerName.endsWith(".docx") || lowerName.endsWith(".txt");

    if (!validExt) {
      setError(
        "UNSUPPORTED_FILE_TYPE: Unsupported document format. Allowed formats: PDF, DOCX, TXT."
      );
      setFile(null);
      return;
    }

    setFile(selected);
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a resume file (PDF, DOCX, or TXT)");
      return;
    }

    setError(null);

    try {
      const supabase = createClient();

      let activeProfileId = profileId;
      if (!activeProfileId) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setError("Authentication required: Please log in to upload your resume.");
          return;
        }
        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("auth_user_id", user.id)
          .maybeSingle();
        if (!profile?.id) {
          setError("Profile not found: Unable to resolve student identity.");
          return;
        }
        activeProfileId = profile.id;
        setProfileId(activeProfileId);
      }

      // Step 1: Direct Browser Upload to Private Supabase Storage
      setStage("uploading");

      const sanitizedName = file.name
        .replace(/[^a-zA-Z0-9.-]/g, "_")
        .replace(/_{2,}/g, "_");
      const storagePath = `${activeProfileId}/${Date.now()}_${sanitizedName}`;

      const { error: uploadErr } = await supabase.storage
        .from("resumes")
        .upload(storagePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type || "application/octet-stream",
        });

      if (uploadErr) {
        setStage("error");
        setError(
          `Upload to private storage failed: ${uploadErr.message}. Ensure you have logged in.`
        );
        return;
      }

      setStage("extracting");

      // Step 2: Call Server Action with small metadata reference
      setStage("analyzing");
      const res = await analyzeResumeAction({
        storagePath,
        fileName: file.name,
        mimeType: file.type,
      });

      if (!res.success || !res.result) {
        setStage("error");
        setError(res.error || "Failed to analyze resume document.");
        return;
      }

      setAnalysisResult(res.result);
      setExtractedChars(res.extractedChars || null);
      setStage("complete");
    } catch (err: unknown) {
      setStage("error");
      setError(err instanceof Error ? err.message : "An unexpected error occurred during resume analysis.");
    }
  };

  const handleAcceptSkill = async (skill: ResumeSkillSignalItem) => {
    if (!skill.canonicalSkillId) return;

    setAcceptingSkillId(skill.canonicalSkillId);
    try {
      const levelMap: Record<string, SkillLevel> = {
        basic: "beginner",
        exposure: "beginner",
        intermediate: "intermediate",
        strong: "advanced",
        unknown: "beginner",
      };

      const res = await acceptResumeSkillSuggestionAction({
        skillId: skill.canonicalSkillId,
        level: levelMap[skill.proficiencySignal] || "beginner",
        confidence: skill.proficiencySignal === "strong" ? 40 : 30,
      });

      if (res.success) {
        setAcceptedSkillIds((prev) => new Set(prev).add(skill.canonicalSkillId!));
      } else {
        alert(res.error || "Failed to accept skill.");
      }
    } catch {
      alert("Error adding skill to self-declared profile.");
    } finally {
      setAcceptingSkillId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Top Hero Banner */}
      <AyushHero
        badgeText="Dual-Path AI & Deterministic Intelligence"
        title="Resume Intelligence & Profile Understanding"
        subtitle="Extract clinical experience, AYUSH competencies, and educational milestones from your resume. Features dual-path AI analysis with guaranteed deterministic fallback."
      />

      {/* Upload Box Card */}
      <AyushCard className="p-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-200/70 pb-3">
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                Upload Your Resume / CV
              </AyushCardTitle>
              <AyushCardDescription>
                Supported formats: PDF, DOCX, TXT &bull; Maximum file size: 5 MB &bull; Private secure storage
              </AyushCardDescription>
            </div>
            <AyushBadge variant="forest" size="sm">
              Private Storage
            </AyushBadge>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              file
                ? "border-emerald-600 bg-emerald-50/20"
                : "border-stone-300 hover:border-stone-500 bg-[#FAF7F0]/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100/70 flex items-center justify-center text-[#0E382B]">
                <UploadCloud className="h-6 w-6" />
              </div>
              {file ? (
                <div>
                  <p className="text-sm font-bold text-stone-900">{file.name}</p>
                  <p className="text-xs text-stone-500">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready for analysis
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-bold text-stone-800">
                    Click to select resume file or drag & drop here
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    PDF, DOCX, or TXT up to 5 MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div className="text-xs text-stone-500">
              {stage === "uploading" && "Uploading to private secure storage..."}
              {stage === "extracting" && "Extracting text..."}
              {stage === "analyzing" && "Analyzing competencies..."}
              {stage === "complete" && extractedChars && `Analysis complete (${extractedChars} chars extracted)`}
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={!file || stage === "uploading" || stage === "extracting" || stage === "analyzing"}
              className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs px-5 rounded-xl font-bold gap-1.5 shadow-xs"
            >
              {stage === "uploading" || stage === "extracting" || stage === "analyzing" ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing Resume...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#E6C687]" />
                  <span>Analyze Resume</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </AyushCard>

      {/* Analysis Results Display */}
      {analysisResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Analysis Source Header Badge */}
          <div className="flex items-center justify-between flex-wrap gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-600">Analysis Engine:</span>
              <AyushBadge
                variant={analysisResult.source === "ai" ? "forest" : "gold"}
                size="sm"
                className="gap-1 font-bold"
              >
                {analysisResult.source === "ai" ? (
                  <>
                    <Cpu className="h-3 w-3" />
                    <span>{analysisResult.providerName || "Google Gemini AI"}</span>
                  </>
                ) : (
                  <>
                    <Cpu className="h-3 w-3" />
                    <span>Deterministic Resume Analyzer (Offline Fallback)</span>
                  </>
                )}
              </AyushBadge>
            </div>
            <span className="text-xs text-stone-400">
              Independent Resume Intelligence Layer
            </span>
          </div>

          {/* 1. Prominent RESUME PROFILE SCORE Card */}
          <AyushCard className="p-6 border-t-4 border-t-[#0E382B] shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-stone-200/70">
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#B85D38]">
                    Independent Intelligence Metric
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-[#14261C]">
                  Resume Profile Score
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Based on document completeness, experience depth, canonical skill specificity, and professional presentation.
                </p>
                <div className="p-2.5 rounded-lg bg-[#FAF7F0] border border-stone-200 text-[11px] text-stone-600 flex items-start gap-2 mt-2">
                  <Info className="h-4 w-4 text-[#0E382B] shrink-0 mt-0.5" />
                  <span>
                    <strong>Disclaimer:</strong> {analysisResult.disclaimer}
                  </span>
                </div>
              </div>

              {/* Big Score Pill */}
              <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#FAF7F0] border border-stone-200/80 shrink-0 min-w-[170px] text-center shadow-xs">
                <div className="text-4xl font-extrabold text-[#0E382B]">
                  {analysisResult.resumeProfileScore}
                  <span className="text-xl text-stone-400 font-bold">/100</span>
                </div>
                <div className="text-[10px] uppercase font-bold text-stone-500 tracking-wider mt-1">
                  Resume Quality & Fit
                </div>
              </div>
            </div>

            {/* 8-Component Score Breakdown Grid */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Score Composition Breakdown
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Education</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.education} / 20 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Experience Evidence</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.experience} / 20 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Skill Specificity</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.skillSpecificity} / 20 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Projects & Research</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.projects} / 15 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Certifications</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.certifications} / 10 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Career Clarity</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.careerClarity} / 5 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Soft Skills</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.softSkills} / 5 pts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Contact & Presentation</div>
                  <div className="text-base font-bold text-stone-900">
                    {analysisResult.scoreBreakdown.presentation} / 5 pts
                  </div>
                </div>
              </div>
            </div>
          </AyushCard>

          {/* 2. Candidate Snapshot Card */}
          <AyushCard className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
              <AyushCardTitle className="text-base">
                Candidate Snapshot
              </AyushCardTitle>
              <AyushBadge variant="sage" size="sm">
                Extracted Profile
              </AyushBadge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-stone-400 font-semibold block text-[10px] uppercase">
                  Candidate Name
                </span>
                <span className="text-stone-900 font-bold text-sm">
                  {analysisResult.candidate.name || "Candidate Name"}
                </span>
              </div>

              <div>
                <span className="text-stone-400 font-semibold block text-[10px] uppercase">
                  Headline / Target
                </span>
                <span className="text-stone-800 font-medium line-clamp-2">
                  {analysisResult.candidate.headline || "BAMS Graduate"}
                </span>
              </div>

              <div>
                <span className="text-stone-400 font-semibold block text-[10px] uppercase">
                  Location
                </span>
                <span className="text-stone-800 font-medium flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#B85D38]" />
                  {analysisResult.candidate.location || "Location Not Specified"}
                </span>
              </div>

              <div>
                <span className="text-stone-400 font-semibold block text-[10px] uppercase">
                  Contact
                </span>
                <span className="text-stone-800 font-medium truncate block">
                  {analysisResult.candidate.email || analysisResult.candidate.phone || "On File"}
                </span>
              </div>
            </div>
          </AyushCard>

          {/* 3. Education & Clinical Experience Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Education Card */}
            <AyushCard className="p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-200/70 pb-3">
                <GraduationCap className="h-5 w-5 text-[#0E382B]" />
                <AyushCardTitle className="text-base">
                  Education & Academic Qualifications
                </AyushCardTitle>
              </div>

              {analysisResult.education.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No formal education entries detected.</p>
              ) : (
                <div className="space-y-3">
                  {analysisResult.education.map((edu, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#FAF7F0]/60 border border-stone-200 space-y-1 text-xs">
                      <div className="font-bold text-stone-900 text-sm">{edu.degree}</div>
                      {edu.institution && (
                        <div className="text-stone-600 font-medium">{edu.institution}</div>
                      )}
                      <div className="text-[11px] text-stone-400 flex items-center justify-between">
                        <span>{edu.fieldOfStudy || "Ayurvedic Medicine"}</span>
                        <span>{edu.duration || "2021–2026"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AyushCard>

            {/* Experience Card */}
            <AyushCard className="p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-200/70 pb-3">
                <Briefcase className="h-5 w-5 text-[#B85D38]" />
                <AyushCardTitle className="text-base">
                  Clinical Experience & Internships
                </AyushCardTitle>
              </div>

              {analysisResult.experience.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No clinical experience entries detected.</p>
              ) : (
                <div className="space-y-3">
                  {analysisResult.experience.map((exp, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#FAF7F0]/60 border border-stone-200 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-stone-900 block text-sm">{exp.title}</span>
                          <span className="text-stone-600 font-medium">{exp.organization}</span>
                        </div>
                        {exp.duration && (
                          <AyushBadge variant="parchment" size="sm">
                            {exp.duration}
                          </AyushBadge>
                        )}
                      </div>

                      {exp.highlights.length > 0 && (
                        <ul className="space-y-1 pt-1 border-t border-stone-200/60 text-[11px] text-stone-600">
                          {exp.highlights.map((h, hIdx) => (
                            <li key={hIdx} className="flex items-start gap-1.5">
                              <span className="text-[#0E382B] font-bold">&bull;</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </AyushCard>
          </div>

          {/* 4. Projects, Certifications & Languages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Projects */}
            <AyushCard className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-stone-800">
                <BookOpen className="h-4 w-4 text-[#0E382B]" />
                <h4 className="text-sm font-bold">Research Projects ({analysisResult.projects.length})</h4>
              </div>
              {analysisResult.projects.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No project entries found.</p>
              ) : (
                <div className="space-y-2">
                  {analysisResult.projects.map((p, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-xs">
                      <div className="font-bold text-stone-900">{p.title}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">{p.summary}</div>
                    </div>
                  ))}
                </div>
              )}
            </AyushCard>

            {/* Certifications */}
            <AyushCard className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-stone-800">
                <Award className="h-4 w-4 text-emerald-700" />
                <h4 className="text-sm font-bold">Certifications & Workshops ({analysisResult.certifications.length})</h4>
              </div>
              {analysisResult.certifications.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No certifications detected.</p>
              ) : (
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {analysisResult.certifications.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 bg-emerald-50/40 p-2 rounded-lg border border-emerald-100">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="font-medium text-[11px]">{c}</span>
                    </li>
                  ))}
                </ul>
              )}
            </AyushCard>

            {/* Languages */}
            <AyushCard className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-stone-800">
                <Globe2 className="h-4 w-4 text-indigo-700" />
                <h4 className="text-sm font-bold">Languages & Soft Skills</h4>
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase">Languages:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {analysisResult.languages.map((l, idx) => (
                      <AyushBadge key={idx} variant="parchment" size="sm">
                        {l}
                      </AyushBadge>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100">
                  <span className="text-[10px] font-bold text-stone-400 uppercase">Soft Skills:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {analysisResult.softSkills.map((s, idx) => (
                      <AyushBadge key={idx} variant="sage" size="sm">
                        {s}
                      </AyushBadge>
                    ))}
                  </div>
                </div>
              </div>
            </AyushCard>
          </div>

          {/* 5. Detected Resume Skill Signals */}
          <AyushCard className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3">
              <div>
                <AyushCardTitle className="text-base flex items-center gap-2">
                  <Layers className="h-5 w-5 text-[#0E382B]" />
                  <span>Detected Resume Skill Signals</span>
                </AyushCardTitle>
                <AyushCardDescription>
                  Competencies extracted from resume text. Accepting adds as <strong>Self-Declared</strong> to your profile.
                </AyushCardDescription>
              </div>
              <AyushBadge variant="forest" size="sm">
                {analysisResult.skills.length} Canonical AYUSH Skills
              </AyushBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysisResult.skills.map((s, idx) => {
                const isAccepted = s.canonicalSkillId && acceptedSkillIds.has(s.canonicalSkillId);
                const isAccepting = s.canonicalSkillId === acceptingSkillId;

                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-stone-200 bg-white space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-xs text-stone-900">{s.skillName}</span>
                        <AyushBadge
                          variant={
                            s.proficiencySignal === "strong"
                              ? "forest"
                              : s.proficiencySignal === "intermediate"
                              ? "sage"
                              : "gold"
                          }
                          size="sm"
                          className="capitalize"
                        >
                          Signal: {s.proficiencySignal}
                        </AyushBadge>
                      </div>

                      {s.evidenceSnippets.length > 0 && (
                        <p className="text-[11px] text-stone-500 bg-[#FAF7F0] p-2 rounded-lg border border-stone-200/70 italic">
                          &quot;{s.evidenceSnippets[0]}&quot;
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                      <span className="text-[10px] text-stone-400 font-medium">
                        Resume Evidence
                      </span>

                      {s.canonicalSkillId && (
                        <Button
                          size="sm"
                          variant={isAccepted ? "outline" : "default"}
                          disabled={isAccepted || isAccepting}
                          onClick={() => handleAcceptSkill(s)}
                          className={`text-[11px] h-7 px-2.5 rounded-lg ${
                            isAccepted
                              ? "text-emerald-700 bg-emerald-50 border-emerald-300"
                              : "bg-[#0E382B] hover:bg-[#184F3E] text-white"
                          }`}
                        >
                          {isAccepted ? (
                            <>
                              <Check className="h-3 w-3 mr-1" /> Self-Declared
                            </>
                          ) : isAccepting ? (
                            "Adding..."
                          ) : (
                            "+ Add as Self-Declared"
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {analysisResult.unmappedSkills.length > 0 && (
              <div className="pt-3 border-t border-stone-100">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                  Unmapped Tools & Technologies:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {analysisResult.unmappedSkills.map((tool, idx) => (
                    <AyushBadge key={idx} variant="parchment" size="sm">
                      {tool}
                    </AyushBadge>
                  ))}
                </div>
              </div>
            )}
          </AyushCard>

          {/* 6. Strengths, Gaps & Recommendations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Strengths */}
            <AyushCard className="p-5 space-y-3 border-emerald-200 bg-emerald-50/20">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Detected Strengths</span>
              </div>
              <ul className="space-y-1.5 text-xs text-stone-700">
                {analysisResult.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">&bull;</span>
                    <span className="text-[11px]">{s}</span>
                  </li>
                ))}
              </ul>
            </AyushCard>

            {/* Resume Gaps */}
            <AyushCard className="p-5 space-y-3 border-amber-200 bg-amber-50/20">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                <span>Resume Evidence Gaps</span>
              </div>
              <ul className="space-y-1.5 text-xs text-stone-700">
                {analysisResult.resumeGaps.map((g, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-amber-600 font-bold">&bull;</span>
                    <span className="text-[11px]">{g}</span>
                  </li>
                ))}
              </ul>
            </AyushCard>

            {/* Recommendations */}
            <AyushCard className="p-5 space-y-3 border-indigo-200 bg-indigo-50/20">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                <TrendingUp className="h-4 w-4 text-indigo-600" />
                <span>Resume Recommendations</span>
              </div>
              <ul className="space-y-1.5 text-xs text-stone-700">
                {analysisResult.recommendations.map((r, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold">&bull;</span>
                    <span className="text-[11px]">{r}</span>
                  </li>
                ))}
              </ul>
            </AyushCard>
          </div>

          {/* Bottom Authority Disclaimer & CTAs */}
          <div className="rounded-2xl border border-stone-300 bg-[#FAF7F0] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-stone-900">
                Want to build your authoritative Skill Genome?
              </h4>
              <p className="text-xs text-stone-600">
                Resume analysis is advisory. Complete standardized clinical assessments to benchmark competencies and unlock Direct Apply for verified opportunities.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link href="/dashboard/student/skills">
                <Button variant="outline" size="sm" className="text-xs font-bold rounded-xl">
                  View Skill Genome
                </Button>
              </Link>
              <Link href="/dashboard/student/assessments">
                <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold rounded-xl gap-1.5">
                  <span>Take Assessment</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
