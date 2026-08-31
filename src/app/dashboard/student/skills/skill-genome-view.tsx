"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Layers,
  Clock,
  Sparkles,
  ShieldCheck,
  FileCheck2,
  BrainCircuit,
  Plus,
  Search,
  Check,
  AlertCircle,
  Trash2,
  ArrowRight,
} from "lucide-react";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
  AyushMetric,
  AyushSectionHeader,
  AyushEmptyState,
} from "@/components/ayush";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  getCareerRoleGapAction,
  declareStudentSkillsAction,
  removeDeclaredStudentSkillAction,
} from "@/lib/assessment/actions";
import type {
  SkillGenomeState,
  CareerRole,
  SkillGapItem,
  StudentSkillDetail,
  Skill,
} from "@/types/domain";

import { DomainRadarChart, type RadarDataPoint } from "@/components/ui/radar-chart";

interface SkillGenomeViewProps {
  initialGenome: SkillGenomeState;
  careerRoles: CareerRole[];
  canonicalSkills?: (Skill & { category?: { id: string; name: string; slug: string } })[];
  canonicalCategories?: { id: string; name: string; slug: string }[];
}

export function SkillGenomeView({
  initialGenome,
  careerRoles,
  canonicalSkills = [],
  canonicalCategories = [],
}: SkillGenomeViewProps) {
  const router = useRouter();
  const [selectedSkill, setSelectedSkill] = React.useState<StudentSkillDetail | null>(null);
  const [selectedRoleId, setSelectedRoleId] = React.useState<string>(
    careerRoles[0]?.id || ""
  );
  const [roleGaps, setRoleGaps] = React.useState<SkillGapItem[]>([]);
  const [loadingGap, setLoadingGap] = React.useState(false);
  const [gapStats, setGapStats] = React.useState<{ met: number; total: number }>({
    met: 0,
    total: 0,
  });

  // State for "What skills do you know?" Self-Declaration Modal
  const [isDeclareOpen, setIsDeclareOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = React.useState<string>("all");
  const [selectedSkillIds, setSelectedSkillIds] = React.useState<string[]>([]);
  const [isDeclaring, setIsDeclaring] = React.useState(false);
  const [declareError, setDeclareError] = React.useState<string | null>(null);
  const [declareSuccess, setDeclareSuccess] = React.useState<string | null>(null);

  // Load career role gap analysis
  const fetchRoleGap = React.useCallback(async (roleId: string) => {
    if (!roleId) return;
    setLoadingGap(true);
    try {
      const res = await getCareerRoleGapAction(roleId);
      if (res.success && res.data) {
        setRoleGaps(res.data.gaps);
        setGapStats({
          met: res.data.overallMetCount,
          total: res.data.totalRequired,
        });
      }
    } catch {
      // ignore
    } finally {
      setLoadingGap(false);
    }
  }, []);

  React.useEffect(() => {
    if (selectedRoleId) {
      fetchRoleGap(selectedRoleId);
    }
  }, [selectedRoleId, fetchRoleGap]);

  const categories = initialGenome.categories || [];

  // Compute canonical 6-domain radar data points
  const radarData: RadarDataPoint[] = React.useMemo(() => {
    if (categories.length === 0) {
      return [
        { domain: "Clinical Ayurveda", shortName: "Ayurveda", score: 0, assessedCount: 0, totalSkills: 8 },
        { domain: "Pharmacology & Dravyaguna", shortName: "Dravyaguna", score: 0, assessedCount: 0, totalSkills: 6 },
        { domain: "Research & GCP", shortName: "Research", score: 0, assessedCount: 0, totalSkills: 8 },
        { domain: "Yoga & Integrative", shortName: "Yoga", score: 0, assessedCount: 0, totalSkills: 3 },
        { domain: "Professional Skills", shortName: "Professional", score: 0, assessedCount: 0, totalSkills: 5 },
      ];
    }

    return categories.map((cat) => {
      const skills = cat.skills || [];
      const shortName = cat.name.split(" ")[0] || "Domain";

      return {
        domain: cat.name,
        shortName,
        score: Math.round(cat.average_confidence || 0),
        assessedCount: cat.assessed_count || 0,
        totalSkills: Math.max(skills.length, 1),
      };
    });
  }, [categories]);

  // Handle skill selection toggling in declaration modal
  const handleToggleSkill = (skillId: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  // Submit declared skills
  const handleSaveDeclaredSkills = async () => {
    if (selectedSkillIds.length === 0) {
      setDeclareError("Please select at least one skill to self-declare.");
      return;
    }

    setIsDeclaring(true);
    setDeclareError(null);
    setDeclareSuccess(null);

    const res = await declareStudentSkillsAction(selectedSkillIds);
    setIsDeclaring(false);

    if (res.success) {
      setDeclareSuccess(`Successfully declared ${res.data?.declaredCount || selectedSkillIds.length} competencies!`);
      setTimeout(() => {
        setIsDeclareOpen(false);
        setDeclareSuccess(null);
        setSelectedSkillIds([]);
        router.refresh();
      }, 1200);
    } else {
      setDeclareError(res.error || "Failed to declare skills.");
    }
  };

  // Handle removing a self-declared skill
  const handleRemoveSkill = async (skillId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Remove this self-declared competency from your profile?")) return;

    const res = await removeDeclaredStudentSkillAction(skillId);
    if (res.success) {
      router.refresh();
    }
  };

  // Filter canonical skills for modal
  const filteredCanonicalSkills = canonicalSkills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      selectedCategoryFilter === "all" || s.category_id === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Calculate 3-state summary metrics
  const allStudentSkills = initialGenome.skills || [];
  const selfDeclaredCount = allStudentSkills.filter((s) => s.self_declared).length;
  const verifiedCount = allStudentSkills.filter((s) =>
    s.evidence.some((e) => e.verification_status === "verified")
  ).length;
  const assessedCount = allStudentSkills.length - selfDeclaredCount;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      {/* Header with Dual Actions */}
      <AyushSectionHeader
        title="AYUSH Skill Genome & Competency Matrix"
        subtitle="Authoritative multivariate competency framework anchored in clinical OSCE benchmarks and ward log evidence"
        badge={
          <AyushBadge variant="forest" size="sm">
            Deterministic Genome
          </AyushBadge>
        }
        action={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsDeclareOpen(true)}
              className="text-xs gap-1.5 rounded-xl border-emerald-700/40 text-[#0E382B] hover:bg-emerald-50 font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>What skills do you know?</span>
            </Button>
            <Link href="/dashboard/student/assessments">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5 rounded-xl px-4 font-bold shadow-xs">
                <FileCheck2 className="h-3.5 w-3.5 text-[#E6C687]" />
                <span>Take Assessment</span>
              </Button>
            </Link>
          </div>
        }
      />

      {/* Truthful Empty Genome Notice */}
      {allStudentSkills.length === 0 && (
        <AyushEmptyState
          icon={<BrainCircuit className="h-8 w-8 text-[#0E382B]" />}
          title="Your Skill Genome begins here"
          description="Self-declare the AYUSH and research skills you are familiar with, then take standardized clinical assessments to benchmark your competencies and generate verified evidence proofs."
          action={
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                onClick={() => setIsDeclareOpen(true)}
                className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5 rounded-xl font-bold"
              >
                <Plus className="h-3.5 w-3.5 text-[#E6C687]" />
                <span>Select Known Skills</span>
              </Button>
              <Link href="/dashboard/student/assessments">
                <Button size="sm" variant="outline" className="text-xs gap-1.5 rounded-xl font-bold">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>Take First Assessment</span>
                </Button>
              </Link>
            </div>
          }
        />
      )}

      {/* 3-State Competency Breakdown KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <AyushMetric
          label="Total Competencies"
          value={`${allStudentSkills.length} Skills`}
          subtext="On active student profile"
          icon={<BrainCircuit className="h-5 w-5" />}
          accentColor="forest"
        />
        <AyushMetric
          label="Verified Skills"
          value={`${verifiedCount} Verified`}
          subtext="Backed by verified proofs"
          icon={<ShieldCheck className="h-5 w-5" />}
          accentColor="herbal"
        />
        <AyushMetric
          label="Assessed Skills"
          value={`${assessedCount} Assessed`}
          subtext="Evaluated via clinical tests"
          icon={<FileCheck2 className="h-5 w-5" />}
          accentColor="sage"
        />
        <AyushMetric
          label="Self-Declared"
          value={`${selfDeclaredCount} Declared`}
          subtext="Pending verification/tests"
          icon={<Clock className="h-5 w-5" />}
          accentColor="gold"
        />
      </div>

      {/* Domain Proficiency Radar Chart */}
      <AyushCard className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <AyushCardTitle className="text-base sm:text-lg flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-emerald-700" />
              <span>AYUSH Clinical Domain Competency Radar</span>
            </AyushCardTitle>
            <AyushCardDescription>
              Multivariate proficiency visualization across canonical AYUSH medical and research domains
            </AyushCardDescription>
          </div>
          <AyushBadge variant="sage" size="sm">
            Dynamic Verification Engine
          </AyushBadge>
        </div>
        <div className="pt-2 flex flex-col items-center justify-center bg-[#FAF7F0]/60 rounded-2xl p-4 border border-stone-200/60">
          <DomainRadarChart data={radarData} size={360} className="w-full max-w-[380px]" />
        </div>
      </AyushCard>

      {/* Section 1: Career-Role Competency Gap Analyzer */}
      <AyushCard className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 border-b border-stone-200/70 pb-3">
          <div>
            <AyushCardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-[#B85D38]" />
              <span>Career-Role Competency Gap Analyzer</span>
            </AyushCardTitle>
            <AyushCardDescription>
              Compare your current verified competencies against standardized industry role criteria
            </AyushCardDescription>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-stone-500 shrink-0">Target Role:</span>
            <Select
              id="careerRoleSelect"
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="text-xs max-w-xs rounded-xl border-stone-300"
            >
              {careerRoles.map((cr) => (
                <option key={cr.id} value={cr.id}>
                  {cr.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs bg-[#FAF7F0] p-3.5 rounded-xl border border-stone-200">
            <div className="flex items-center gap-2 font-medium">
              <span className="text-stone-600">Readiness Progress:</span>
              <span className="font-bold text-[#0E382B]">
                {gapStats.met} of {gapStats.total} competencies met
              </span>
            </div>
            <AyushBadge variant={gapStats.met === gapStats.total && gapStats.total > 0 ? "forest" : "gold"} size="sm">
              {gapStats.total > 0
                ? `${Math.round((gapStats.met / gapStats.total) * 100)}% Matched`
                : "No requirements"}
            </AyushBadge>
          </div>

          {loadingGap ? (
            <div className="text-center py-6 text-xs text-stone-500">Computing competency gaps...</div>
          ) : (
            <div className="divide-y divide-stone-100">
              {roleGaps.map((g) => {
                const isMet = g.status === "met";
                const isPartial = g.status === "partial";

                return (
                  <div
                    key={g.skill.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#14261C]">
                          {g.skill.name}
                        </span>
                        {g.is_mandatory && (
                          <AyushBadge variant="copper" size="sm">
                            Mandatory
                          </AyushBadge>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500">{g.gap_description}</p>
                      <div className="text-[10px] text-stone-400">
                        Target Level: <span className="capitalize font-semibold text-stone-600">{g.required_level}</span> &bull; Importance Weight: {g.required_importance}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right text-[11px]">
                        <div className="font-bold text-stone-700">
                          {g.student_level ? (
                            <span className="capitalize">{g.student_level}</span>
                          ) : (
                            <span className="text-stone-400 italic">Not Assessed</span>
                          )}
                        </div>
                        <div className="text-stone-400 text-[10px]">
                          {g.student_confidence > 0 ? `${g.student_confidence}% Conf.` : "--"}
                        </div>
                      </div>

                      <AyushBadge
                        variant={isMet ? "forest" : isPartial ? "gold" : "outline"}
                        size="md"
                        className="capitalize"
                      >
                        {g.status}
                      </AyushBadge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AyushCard>

      {/* Section 2: Detailed Competency Taxonomy Portfolio by Category */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <AyushCardTitle className="text-base sm:text-lg">
              Competency Portfolio by Category
            </AyushCardTitle>
            <AyushCardDescription>
              Inspect verified proofs, assessed levels, and self-declared competencies across canonical AYUSH categories.
            </AyushCardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsDeclareOpen(true)}
            className="text-xs gap-1.5 rounded-xl border-emerald-700/40 text-[#0E382B] font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Competency</span>
          </Button>
        </div>

        {categories.map((cat) => {
          const catSkills = cat.skills || [];

          return (
            <AyushCard key={cat.id} className="p-6">
              <div className="flex items-center justify-between mb-3 border-b border-stone-200/70 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-100/70 text-[#0E382B]">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#14261C]">
                      {cat.name}
                    </h4>
                    {cat.description && (
                      <p className="text-[11px] text-stone-500">{cat.description}</p>
                    )}
                  </div>
                </div>
                <AyushBadge variant="sage" size="sm">
                  {catSkills.length} Competencies
                </AyushBadge>
              </div>

              <div>
                {catSkills.length === 0 ? (
                  <div className="py-4 text-center">
                    <p className="text-xs text-stone-400 italic mb-2">
                      No competencies recorded in this domain yet.
                    </p>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSelectedCategoryFilter(cat.id);
                        setIsDeclareOpen(true);
                      }}
                      className="text-xs text-[#0E382B] hover:bg-emerald-50 font-bold"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      <span>Declare skills in {cat.name}</span>
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {catSkills.map((s) => {
                      const isVerified = s.evidence.some((e) => e.verification_status === "verified");
                      const isSelfDeclared = s.self_declared && !isVerified && s.confidence_score === 0;

                      return (
                        <div
                          key={s.id}
                          onClick={() => setSelectedSkill(s)}
                          className={`cursor-pointer rounded-xl border p-4 transition-all space-y-2 relative group ${
                            isVerified
                              ? "border-emerald-300 bg-emerald-50/20 hover:border-emerald-500"
                              : isSelfDeclared
                              ? "border-amber-200 bg-amber-50/20 hover:border-amber-400"
                              : "border-stone-200/80 bg-[#FAF7F0]/40 hover:border-emerald-500"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-xs text-[#14261C] line-clamp-1">
                              {s.skill.name}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {isVerified ? (
                                <AyushBadge variant="forest" size="sm" className="gap-1">
                                  <ShieldCheck className="h-3 w-3" /> Verified
                                </AyushBadge>
                              ) : isSelfDeclared ? (
                                <AyushBadge variant="gold" size="sm">
                                  Self-Declared
                                </AyushBadge>
                              ) : (
                                <AyushBadge variant="sage" size="sm" className="capitalize">
                                  {s.level}
                                </AyushBadge>
                              )}

                              {isSelfDeclared && (
                                <button
                                  type="button"
                                  onClick={(e) => handleRemoveSkill(s.skill_id, e)}
                                  className="text-stone-400 hover:text-red-600 p-0.5 rounded transition-colors opacity-0 group-hover:opacity-100"
                                  title="Remove self-declared skill"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
                            {isSelfDeclared ? (
                              <div className="flex items-center gap-1 text-amber-700 font-semibold text-[10px]">
                                <Clock className="h-3 w-3" />
                                <span>Self-declared &bull; Not yet verified</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-[#0E382B] font-semibold text-[10px] flex-wrap">
                                <span className="capitalize px-1.5 py-0.5 rounded bg-emerald-100/80 text-[#0E382B] font-bold">
                                  {s.level}
                                </span>
                                <span>{s.confidence_score}% Confidence</span>
                                <span className="text-stone-400">&bull;</span>
                                <span className="text-indigo-700 font-bold">{s.freshness_score || 100}% Fresh</span>
                              </div>
                            )}

                            <div className="flex items-center gap-1 text-stone-400 text-[10px] shrink-0">
                              <span>{s.evidence.length} proof{s.evidence.length === 1 ? "" : "s"}</span>
                            </div>
                          </div>

                          {isSelfDeclared && (
                            <div className="pt-1.5 border-t border-amber-200/60 flex items-center justify-between">
                              <span className="text-[10px] text-amber-800 font-medium">
                                Ready for verification?
                              </span>
                              <Link
                                href="/dashboard/student/assessments"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] font-bold text-[#0E382B] hover:underline flex items-center gap-0.5"
                              >
                                <span>Take Assessment</span>
                                <ArrowRight className="h-2.5 w-2.5" />
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </AyushCard>
          );
        })}
      </div>

      {/* Skill Evidence Detail Modal */}
      {selectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4 animate-in fade-in">
          <AyushCard className="max-w-lg w-full shadow-2xl p-6 max-h-[85vh] flex flex-col">
            <div className="pb-3 border-b border-stone-200/80 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <AyushBadge
                    variant={
                      selectedSkill.evidence.some((e) => e.verification_status === "verified")
                        ? "forest"
                        : selectedSkill.self_declared
                        ? "gold"
                        : "sage"
                    }
                    size="sm"
                    className="capitalize"
                  >
                    {selectedSkill.evidence.some((e) => e.verification_status === "verified")
                      ? "Verified Competency"
                      : selectedSkill.self_declared
                      ? "Self-Declared"
                      : `Assessed: ${selectedSkill.level}`}
                  </AyushBadge>
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                    {selectedSkill.skill.category?.name}
                  </span>
                </div>
                <AyushCardTitle className="text-base mt-2">{selectedSkill.skill.name}</AyushCardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSkill(null)}
                className="h-8 w-8 p-0 text-stone-400 hover:text-stone-700 rounded-full"
              >
                ✕
              </Button>
            </div>

            <div className="space-y-4 overflow-y-auto pt-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 rounded-xl bg-[#FAF7F0] border border-stone-200">
                <div>
                  <div className="text-[10px] text-stone-400 uppercase font-bold">Demonstrated Score</div>
                  <div className="text-base font-extrabold text-[#0E382B]">
                    {selectedSkill.self_declared ? "Self-Declared" : `${selectedSkill.confidence_score}%`}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase font-bold">Assigned Level</div>
                  <div className="text-base font-bold text-stone-700 capitalize">
                    {selectedSkill.level}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase font-bold">Confidence Metric</div>
                  <div className="text-base font-extrabold text-emerald-700">
                    {selectedSkill.confidence_score}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase font-bold">Evidence Freshness</div>
                  <div className="text-base font-extrabold text-indigo-700">
                    {selectedSkill.freshness_score || 100}%
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-stone-800 mb-2.5 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#0E382B]" />
                  <span>Supporting Evidence Proofs ({selectedSkill.evidence.length})</span>
                </h4>

                {selectedSkill.evidence.length === 0 ? (
                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-center space-y-2">
                    <p className="text-amber-800 font-semibold text-xs">
                      Self-Declared — Not Yet Formally Verified
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Complete a standardized clinical assessment or accredited course to generate verified evidence proofs for this competency.
                    </p>
                    <Link href="/dashboard/student/assessments" onClick={() => setSelectedSkill(null)}>
                      <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs rounded-xl mt-1">
                        <FileCheck2 className="h-3 w-3 mr-1" />
                        <span>Take Assessment</span>
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedSkill.evidence.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-xl border border-stone-200 space-y-1.5 bg-white"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-stone-900">{ev.title}</span>
                          <AyushBadge
                            variant={ev.verification_status === "verified" ? "forest" : "gold"}
                            size="sm"
                          >
                            {ev.verification_status}
                          </AyushBadge>
                        </div>
                        <p className="text-[11px] text-stone-500">{ev.description}</p>
                        <div className="text-[10px] text-stone-400 flex justify-between pt-1 font-medium">
                          <span>Confidence: {ev.confidence_score}%</span>
                          <span>{new Date(ev.evidence_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <Button size="sm" variant="outline" onClick={() => setSelectedSkill(null)} className="text-xs rounded-xl">
                  Close Detail
                </Button>
              </div>
            </div>
          </AyushCard>
        </div>
      )}

      {/* "What Skills Do You Know?" Student Self-Declaration Modal */}
      {isDeclareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4 animate-in fade-in">
          <AyushCard className="max-w-2xl w-full shadow-2xl p-6 max-h-[90vh] flex flex-col">
            <div className="pb-3 border-b border-stone-200/80 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <AyushBadge variant="forest" size="sm">
                    Canonical Skill Taxonomy
                  </AyushBadge>
                </div>
                <AyushCardTitle className="text-lg mt-1.5 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#C59B3F]" />
                  <span>What skills do you know?</span>
                </AyushCardTitle>
                <AyushCardDescription>
                  Select the clinical, pharmacological, research, and professional skills you are familiar with. They will be recorded as self-declared and ready for verified assessment.
                </AyushCardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDeclareOpen(false)}
                className="h-8 w-8 p-0 text-stone-400 hover:text-stone-700 rounded-full"
              >
                ✕
              </Button>
            </div>

            {/* Search & Category Filters */}
            <div className="py-3 space-y-2.5">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search 30+ canonical AYUSH & research skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#0E382B]"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryFilter("all")}
                  className={`px-3 py-1 rounded-lg font-semibold text-[11px] whitespace-nowrap transition-colors ${
                    selectedCategoryFilter === "all"
                      ? "bg-[#0E382B] text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  All Categories ({canonicalSkills.length})
                </button>
                {canonicalCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryFilter(cat.id)}
                    className={`px-3 py-1 rounded-lg font-semibold text-[11px] whitespace-nowrap transition-colors ${
                      selectedCategoryFilter === cat.id
                        ? "bg-[#0E382B] text-white"
                        : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Selection List */}
            <div className="overflow-y-auto flex-1 space-y-2 pr-1 min-h-[220px]">
              {filteredCanonicalSkills.length === 0 ? (
                <div className="text-center py-10 text-xs text-stone-400">
                  No matching canonical skills found for &quot;{searchQuery}&quot;.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredCanonicalSkills.map((s) => {
                    const isSelected = selectedSkillIds.includes(s.id);
                    const alreadyHas = allStudentSkills.some((sk) => sk.skill_id === s.id);

                    return (
                      <div
                        key={s.id}
                        onClick={() => !alreadyHas && handleToggleSkill(s.id)}
                        className={`p-3 rounded-xl border transition-all text-xs flex flex-col justify-between gap-1.5 ${
                          alreadyHas
                            ? "opacity-60 bg-stone-100 border-stone-200 cursor-not-allowed"
                            : isSelected
                            ? "border-[#0E382B] bg-emerald-50 cursor-pointer shadow-xs"
                            : "border-stone-200 hover:border-stone-400 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-stone-900">{s.name}</span>
                          {alreadyHas ? (
                            <span className="text-[10px] text-stone-500 font-bold">On Profile</span>
                          ) : isSelected ? (
                            <div className="h-4 w-4 rounded-full bg-[#0E382B] text-white flex items-center justify-center">
                              <Check className="h-3 w-3" />
                            </div>
                          ) : (
                            <div className="h-4 w-4 rounded-full border border-stone-300" />
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 line-clamp-2">
                          {s.description}
                        </p>
                        <div className="text-[10px] text-stone-400 font-medium">
                          {s.category?.name || "Canonical AYUSH"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Error or Success feedback */}
            {declareError && (
              <div className="mt-3 p-2.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-1.5 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{declareError}</span>
              </div>
            )}
            {declareSuccess && (
              <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs flex items-center gap-1.5 border border-emerald-200">
                <Check className="h-4 w-4 shrink-0" />
                <span>{declareSuccess}</span>
              </div>
            )}

            {/* Modal Footer */}
            <div className="pt-4 border-t border-stone-200/80 flex items-center justify-between gap-3 mt-3">
              <span className="text-xs text-stone-500 font-semibold">
                {selectedSkillIds.length} skills selected for declaration
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsDeclareOpen(false)}
                  className="text-xs rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveDeclaredSkills}
                  disabled={isDeclaring || selectedSkillIds.length === 0}
                  className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold rounded-xl px-4"
                >
                  {isDeclaring ? "Saving..." : "Save Self-Declared Skills"}
                </Button>
              </div>
            </div>
          </AyushCard>
        </div>
      )}
    </div>
  );
}
