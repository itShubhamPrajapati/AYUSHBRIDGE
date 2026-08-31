"use client";

import * as React from "react";
import {
  UploadCloud,
  FileText,
  Sparkles,
  AlertCircle,
  ShieldAlert,
  Layers,
  Award,
  BookOpen,
  Briefcase,
  Check,
  RefreshCw,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
  analyzeResumeAction,
  acceptResumeSkillSuggestionAction,
} from "@/lib/ai/actions";
import type { ResumeAnalysisResult, ResumeCandidateSkill } from "@/lib/ai/schemas/resume";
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
  const [analysisResult, setAnalysisResult] = React.useState<ResumeAnalysisResult | null>(null);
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

    // Client-side validation: Non-empty file
    if (selected.size === 0) {
      setError("EMPTY_FILE: The selected file is empty. Please select a valid document.");
      setFile(null);
      return;
    }

    // Client-side validation: Max 5 MB
    if (selected.size > 5 * 1024 * 1024) {
      setError("FILE_TOO_LARGE: File exceeds maximum allowed size of 5 MB.");
      setFile(null);
      return;
    }

    // Client-side validation: Format & Extension
    const lowerName = selected.name.toLowerCase();
    const validExt =
      lowerName.endsWith(".pdf") || lowerName.endsWith(".docx") || lowerName.endsWith(".txt");
    const validMime = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ].includes(selected.type);

    if (!validExt && !validMime) {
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

      // Ensure profile ID is resolved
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

      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${activeProfileId}/${Date.now()}_${sanitizedFileName}`;

      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from("resumes")
        .upload(storagePath, file, {
          contentType: file.type || "application/octet-stream",
          upsert: false, // Maintain unique versioned file objects
        });

      if (uploadErr || !uploadData) {
        setStage("error");
        setError("UPLOAD_FAILED: Failed to upload resume document to secure storage.");
        return;
      }

      // Step 2: Uploaded state
      setStage("uploaded");

      // Step 3: Server Action Call with only storage path reference (No binary payload)
      setStage("extracting");

      // Brief visual transition to indicate processing stages
      setTimeout(() => {
        setStage("analyzing");
      }, 400);

      const res = await analyzeResumeAction({
        storagePath: uploadData.path || storagePath,
        fileName: file.name,
        mimeType: file.type,
      });

      if (res.success && res.result) {
        setStage("complete");
        setAnalysisResult(res.result);
        setExtractedChars(res.extractedChars || null);
      } else {
        setStage("error");
        setError(res.error || "Failed to analyze resume document");
      }
    } catch (err: unknown) {
      setStage("error");
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred during resume processing."
      );
    }
  };

  const isProcessing =
    stage === "uploading" || stage === "uploaded" || stage === "extracting" || stage === "analyzing";

  const handleAcceptSkill = async (
    skillId: string,
    level: SkillLevel,
    confidence: number
  ) => {
    setAcceptingSkillId(skillId);
    const res = await acceptResumeSkillSuggestionAction({
      skillId,
      level,
      confidence,
    });
    setAcceptingSkillId(null);

    if (res.success) {
      setAcceptedSkillIds((prev) => new Set(prev).add(skillId));
    } else {
      setError(res.error || "Failed to accept skill suggestion");
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Zone Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50/50">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={handleFileChange}
            disabled={isProcessing}
            className="hidden"
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-[#0E382B] mb-3">
            <UploadCloud className="h-6 w-6" />
          </div>

          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            Upload Candidate Resume / Clinical CV
            <Lock className="h-3.5 w-3.5 text-slate-400" />
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md">
            Supported formats: <strong>PDF, DOCX, TXT</strong> (Maximum file size: 5 MB).
            Stored in private encrypted storage with direct-to-vault transfer.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="text-xs"
            >
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              {file ? "Change Document" : "Select Document"}
            </Button>

            {file && (
              <Button
                type="button"
                size="sm"
                onClick={handleAnalyze}
                disabled={isProcessing}
                className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    {stage === "uploading" && "Uploading to vault..."}
                    {stage === "uploaded" && "Uploaded..."}
                    {stage === "extracting" && "Extracting text..."}
                    {stage === "analyzing" && "Analyzing competencies with AI..."}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    Extract & Match Skills
                  </>
                )}
              </Button>
            )}
          </div>

          {file && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-md bg-white px-3 py-1 text-xs text-slate-700 border border-slate-200">
              <FileText className="h-3.5 w-3.5 text-emerald-700" />
              <span className="font-medium">{file.name}</span>
              <span className="text-slate-400">
                ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            </div>
          )}

          {/* Progress Stage Tracker */}
          {isProcessing && (
            <div className="mt-4 w-full max-w-md rounded-lg bg-emerald-50/70 p-3 border border-emerald-200">
              <div className="flex items-center justify-between text-[11px] font-medium text-emerald-800 mb-2">
                <span>Direct Vault Processing</span>
                <span className="capitalize">{stage}...</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] text-center">
                <div
                  className={`p-1 rounded ${
                    stage === "uploading" || stage === "uploaded" || stage === "extracting" || stage === "analyzing"
                      ? "bg-[#0E382B] text-white font-semibold"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  1. Direct Upload
                </div>
                <div
                  className={`p-1 rounded ${
                    stage === "extracting" || stage === "analyzing"
                      ? "bg-[#0E382B] text-white font-semibold"
                      : stage === "uploaded"
                      ? "bg-emerald-200 text-emerald-900"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  2. Text Extraction
                </div>
                <div
                  className={`p-1 rounded ${
                    stage === "analyzing"
                      ? "bg-[#0E382B] text-white font-semibold"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  3. AI Matching
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Analysis Notice: </span>
              {error}
            </div>
          </div>
        )}
      </div>


      {/* Analysis Results Display */}
      {analysisResult && (
        <div className="space-y-6">
          {/* Trust Invariant Notice Banner */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900 flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold uppercase tracking-wider text-[11px] block">
                Verification Protocol & Trust Model
              </span>
              <span>
                AI-derived suggestions are mapped strictly to the canonical AYUSH Skill Taxonomy.
                Accepted skills are recorded as <strong>Self-Declared</strong> in your Skill Genome.
                They require standardized domain assessments or verified clinical logs to convert into <strong>Verified Evidence</strong>.
              </span>
            </div>
          </div>

          {/* Section 1: AI Suggested Skills */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-100 text-[#0E382B]">
                  <Layers className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">
                  Suggested Canonical Competencies ({analysisResult.candidate_skills.length})
                </h2>
              </div>
              {extractedChars && (
                <span className="text-[11px] text-slate-400">
                  Extracted {extractedChars.toLocaleString()} characters
                </span>
              )}
            </div>

            {analysisResult.candidate_skills.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No canonical AYUSH skills were detected in the uploaded text.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {analysisResult.candidate_skills.map((item: ResumeCandidateSkill, idx: number) => {
                  const isAccepted = acceptedSkillIds.has(item.canonical_skill_id);
                  const isPending = acceptingSkillId === item.canonical_skill_id;

                  return (
                    <div
                      key={idx}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {item.canonical_skill_name}
                          </span>
                          <Badge variant="outline" className="text-[10px] capitalize">
                            Suggested: {item.estimated_proficiency}
                          </Badge>
                          <Badge
                            className={`text-[10px] ${
                              item.confidence >= 80
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            Confidence: {item.confidence}%
                          </Badge>
                        </div>

                        <p className="text-slate-600 text-[11px] italic bg-slate-50 p-2 rounded border border-slate-100">
                          &quot;{item.evidence_phrase}&quot;
                        </p>
                      </div>

                      <div className="self-end sm:self-start shrink-0">
                        {isAccepted ? (
                          <Badge className="bg-[#0E382B] text-white text-xs px-2.5 py-1">
                            <Check className="h-3 w-3 mr-1" /> Added to Genome (Self-Declared)
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() =>
                              handleAcceptSkill(
                                item.canonical_skill_id,
                                item.estimated_proficiency as SkillLevel,
                                item.confidence
                              )
                            }
                            disabled={isPending}
                            className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-medium"
                          >
                            {isPending ? (
                              <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3 mr-1" />
                            )}
                            Accept Skill
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Suggested Career Roles */}
          {analysisResult.suggested_roles.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-100 text-blue-700">
                  <Briefcase className="h-3.5 w-3.5" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">
                  Suggested AYUSH Career Pathways
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysisResult.suggested_roles.map((r, rIdx) => (
                  <div
                    key={rIdx}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/50"
                  >
                    <div className="font-bold text-slate-900 text-xs">
                      {r.role_title}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {r.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Experience & Project Summaries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Award className="h-4 w-4 text-emerald-700" />
                <h2 className="text-sm font-bold text-slate-900">
                  Experience & Clinical Background
                </h2>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {analysisResult.experience_summary || "No clinical history provided in resume."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4 text-purple-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Projects & Certifications
                </h2>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {analysisResult.project_summaries.map((p, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-1.5">
                    <span className="text-purple-600 font-bold">•</span>
                    <span>{p}</span>
                  </li>
                ))}
                {analysisResult.certification_summaries.map((c, cIdx) => (
                  <li key={`cert-${cIdx}`} className="flex items-start gap-1.5">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span>{c}</span>
                  </li>
                ))}
                {analysisResult.project_summaries.length === 0 &&
                  analysisResult.certification_summaries.length === 0 && (
                    <li className="text-slate-400">No project or certification entries detected.</li>
                  )}
              </ul>
            </div>
          </div>

          {/* Section 4: Unmapped Terms */}
          {analysisResult.unmapped_terms.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <span className="font-semibold text-slate-700 block mb-1">
                Unmapped Terms (Isolated from Canonical Taxonomy):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {analysisResult.unmapped_terms.map((term, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px]"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
