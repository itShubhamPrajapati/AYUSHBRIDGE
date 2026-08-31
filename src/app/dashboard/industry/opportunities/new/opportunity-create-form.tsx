"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import {
  Plus,
  Trash2,
  AlertCircle,
  Briefcase,
  Layers,
  GraduationCap,
  Sparkles,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createOpportunitySchema,
  type CreateOpportunityInput,
} from "@/lib/validation/opportunity";
import { createOpportunityAction } from "@/lib/opportunity/actions";
import { analyzeJobDescriptionAction } from "@/lib/ai/actions";
import type { JDAnalysisResult } from "@/lib/ai/schemas/jd";
import type { Skill, SkillLevel, WorkMode } from "@/types/domain";

interface OpportunityCreateFormProps {
  availableSkills: Skill[];
}

export function OpportunityCreateForm({ availableSkills }: OpportunityCreateFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Phase 6 AI JD Parsing state
  const [rawJdText, setRawJdText] = React.useState("");
  const [isAnalyzingJd, setIsAnalyzingJd] = React.useState(false);
  const [jdAnalysisResult, setJdAnalysisResult] = React.useState<JDAnalysisResult | null>(null);
  const [jdAnalysisError, setJdAnalysisError] = React.useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateOpportunityInput>({
    defaultValues: {
      opportunity_type: "internship",
      work_mode: "on_site",
      duration: "6 months",
      domain: "Ayurveda Clinical Research",
      skills: [
        {
          skill_id: availableSkills[0]?.id || "",
          importance: 80,
          is_mandatory: true,
          minimum_level: "intermediate",
        },
      ],
      eligibility: {
        minimum_cgpa: 6.5,
        allowed_degrees: ["BAMS", "MD (Ayu)", "B.Pharm (Ayu)"],
        graduation_year_min: 2022,
        graduation_year_max: 2027,
        allowed_work_modes: ["on_site", "hybrid"],
        requires_verified_profile: true,
      },
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "skills",
  });

  const handleAnalyzeJD = async () => {
    if (!rawJdText.trim() || rawJdText.trim().length < 20) {
      setJdAnalysisError("Please paste at least 20 characters of job description text");
      return;
    }

    setIsAnalyzingJd(true);
    setJdAnalysisError(null);

    const res = await analyzeJobDescriptionAction({ jdText: rawJdText });
    setIsAnalyzingJd(false);

    if (res.success && res.result) {
      setJdAnalysisResult(res.result);
    } else {
      setJdAnalysisError(res.error || "Failed to analyze job description");
    }
  };

  const handleApplyJDSuggestions = () => {
    if (!jdAnalysisResult) return;

    if (jdAnalysisResult.suggested_title) {
      setValue("title", jdAnalysisResult.suggested_title);
    }
    if (jdAnalysisResult.competency_descriptions) {
      setValue("description", jdAnalysisResult.competency_descriptions);
    }
    if (jdAnalysisResult.domain) {
      setValue("domain", jdAnalysisResult.domain);
    }

    // Map extracted skills to form
    const combinedSkills: {
      skill_id: string;
      importance: number;
      is_mandatory: boolean;
      minimum_level: SkillLevel;
    }[] = [
      ...jdAnalysisResult.required_skills.map((s) => ({
        skill_id: String(s.skill_id),
        importance: Number(s.importance || 75),
        is_mandatory: true,
        minimum_level: s.minimum_level as SkillLevel,
      })),
      ...jdAnalysisResult.optional_skills.map((s) => ({
        skill_id: String(s.skill_id),
        importance: Number(s.importance || 50),
        is_mandatory: false,
        minimum_level: s.minimum_level as SkillLevel,
      })),
    ].filter((s) => availableSkills.some((avail) => avail.id === s.skill_id));

    if (combinedSkills.length > 0) {
      replace(combinedSkills);
    }

    // Apply eligibility suggestions
    if (jdAnalysisResult.eligibility_suggestions) {
      const elig = jdAnalysisResult.eligibility_suggestions;
      if (elig.minimum_cgpa !== null) {
        setValue("eligibility.minimum_cgpa", elig.minimum_cgpa);
      }
      if (elig.suggested_degrees.length > 0) {
        setValue("eligibility.allowed_degrees", elig.suggested_degrees);
      }
      if (elig.allowed_work_modes.length > 0) {
        setValue("eligibility.allowed_work_modes", elig.allowed_work_modes as WorkMode[]);
      }
    }

    setJdAnalysisResult(null);
  };

  const onSubmit = async (data: CreateOpportunityInput) => {
    setIsSubmitting(true);
    setServerError(null);

    const parsed = createOpportunitySchema.safeParse(data);
    if (!parsed.success) {
      setServerError(parsed.error.issues[0]?.message || "Please check all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await createOpportunityAction(parsed.data);
      if (!res.success) {
        setServerError(res.error || "Failed to create opportunity");
        setIsSubmitting(false);
        return;
      }

      router.push("/dashboard/industry/opportunities");
      router.refresh();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "An error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Job Description Drafting Assistant */}
      <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-slate-50 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0E382B] text-white shadow-xs">
            <Sparkles className="h-4 w-4 text-[#E6C687]" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              DeepSeek AI Job Description Parser
            </h3>
            <p className="text-[11px] text-slate-500">
              Paste raw job description text to automatically extract canonical AYUSH skills and eligibility criteria
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <textarea
            rows={3}
            value={rawJdText}
            onChange={(e) => setRawJdText(e.target.value)}
            placeholder="Paste raw JD or internship requirements text here..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
          />

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              AI maps text to canonical taxonomy. You can edit all fields before publishing.
            </span>
            <Button
              type="button"
              size="sm"
              onClick={handleAnalyzeJD}
              disabled={isAnalyzingJd}
              className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold"
            >
              {isAnalyzingJd ? (
                <>
                  <RefreshCw className="h-3 w-3 mr-1.5 animate-spin" />
                  Parsing JD...
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 mr-1.5" />
                  Parse Requirements
                </>
              )}
            </Button>
          </div>
        </div>

        {jdAnalysisError && (
          <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700 flex items-center gap-2 border border-red-200">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{jdAnalysisError}</span>
          </div>
        )}

        {jdAnalysisResult && (
          <div className="p-4 rounded-lg bg-white border border-blue-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-blue-900">
                Parsed Suggestions Ready for Review
              </span>
              <Button
                type="button"
                size="sm"
                onClick={handleApplyJDSuggestions}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                Apply Suggestions to Form
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700">
              <div>
                <strong>Suggested Title:</strong> {jdAnalysisResult.suggested_title || "N/A"}
              </div>
              <div>
                <strong>Domain:</strong> {jdAnalysisResult.domain || "N/A"}
              </div>
              <div className="col-span-2">
                <strong>Extracted Canonical Skills:</strong>{" "}
                {[...jdAnalysisResult.required_skills, ...jdAnalysisResult.optional_skills]
                  .map((s) => `${s.skill_name} (${s.minimum_level})`)
                  .join(", ") || "None"}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {serverError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-xs border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Section 1: Role Overview */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Briefcase className="h-4 w-4 text-[#0E382B]" />
            <h2 className="text-sm font-bold text-slate-900">
              1. Opportunity Details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">
                Opportunity Title *
              </label>
              <input
                type="text"
                {...register("title")}
                placeholder="e.g. Ayurvedic Clinical Research Fellow"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
              {errors.title && (
                <span className="text-[11px] text-red-500 mt-1 block">{errors.title.message}</span>
              )}
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Opportunity Type *
              </label>
              <select
                {...register("opportunity_type")}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              >
                <option value="internship">Internship / Apprenticeship</option>
                <option value="fellowship">Clinical Research Fellowship</option>
                <option value="full_time">Full-Time Placement</option>
                <option value="contract">Clinical Project Contract</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Domain Specialization *
              </label>
              <input
                type="text"
                {...register("domain")}
                placeholder="e.g. Ayurveda Clinical Research, Herbal Formulation"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
              {errors.domain && (
                <span className="text-[11px] text-red-500 mt-1 block">{errors.domain.message}</span>
              )}
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Location *
              </label>
              <input
                type="text"
                {...register("location")}
                placeholder="e.g. New Delhi, NCR or Bangalore, KA"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
              {errors.location && (
                <span className="text-[11px] text-red-500 mt-1 block">{errors.location.message}</span>
              )}
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Work Mode *
              </label>
              <select
                {...register("work_mode")}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              >
                <option value="on_site">On-Site Hospital / Lab</option>
                <option value="hybrid">Hybrid Clinical & Informatics</option>
                <option value="remote">Remote Data Analysis</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Duration *
              </label>
              <input
                type="text"
                {...register("duration")}
                placeholder="e.g. 6 months, 1 year"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Monthly Stipend / Compensation
              </label>
              <input
                type="text"
                {...register("stipend")}
                placeholder="e.g. ₹28,000 / month"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">
                Application Email or Portal URL *
              </label>
              <input
                type="text"
                {...register("application_email")}
                placeholder="e.g. careers@ccras.org or https://hospital.org/careers"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">
                Role Description & Clinical Responsibilities *
              </label>
              <textarea
                rows={4}
                {...register("description")}
                placeholder="Describe key duties, clinical trials, formulation responsibilities, and expected outcomes..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
              {errors.description && (
                <span className="text-[11px] text-red-500 mt-1 block">{errors.description.message}</span>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Canonical Competency Requirements */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                2. Required Canonical Competencies ({fields.length})
              </h2>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                append({
                  skill_id: availableSkills[0]?.id || "",
                  importance: 70,
                  is_mandatory: false,
                  minimum_level: "intermediate",
                })
              }
              className="text-xs gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Competency
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 items-center text-xs"
              >
                <div className="sm:col-span-5">
                  <label className="font-semibold text-slate-600 block mb-1">
                    Canonical Skill *
                  </label>
                  <select
                    {...register(`skills.${index}.skill_id` as const)}
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 bg-white text-slate-900"
                  >
                    {availableSkills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.skill_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="font-semibold text-slate-600 block mb-1">
                    Minimum Level *
                  </label>
                  <select
                    {...register(`skills.${index}.minimum_level` as const)}
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 bg-white text-slate-900"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-600 block mb-1">
                    Weight (1-100)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    {...register(`skills.${index}.importance` as const, { valueAsNumber: true })}
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div className="sm:col-span-1 flex items-center justify-center pt-4 sm:pt-0">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      {...register(`skills.${index}.is_mandatory` as const)}
                      className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                    />
                    <span className="font-semibold text-red-600">Must</span>
                  </label>
                </div>

                <div className="sm:col-span-1 flex justify-end pt-4 sm:pt-0">
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                      className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Deterministic Eligibility Criteria */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <GraduationCap className="h-4 w-4 text-[#0E382B]" />
            <h2 className="text-sm font-bold text-slate-900">
              3. Academic Eligibility Rules
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Minimum Academic CGPA (0.0 - 10.0)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                {...register("eligibility.minimum_cgpa" as const, { valueAsNumber: true })}
                placeholder="e.g. 7.0"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-slate-900"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Required Profile Verification
              </label>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("eligibility.requires_verified_profile" as const)}
                  className="rounded border-slate-300 text-[#0E382B] focus:ring-[#0E382B]"
                />
                <span className="text-slate-700">
                  Require system-verified student credentials
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold px-5"
          >
            {isSubmitting ? "Publishing Opportunity..." : "Publish Opportunity"}
          </Button>
        </div>
      </form>
    </div>
  );
}
