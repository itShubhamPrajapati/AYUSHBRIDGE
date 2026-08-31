import Link from "next/link";
import {
  GraduationCap,
  Sparkles,
  Building2,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import {
  AyushCard,
  AyushBadge,
  AyushMetric,
  AyushHero,
  AyushEmptyState,
} from "@/components/ayush";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  getLearningProgramsAction,
  getStudentLearningSummaryAction,
} from "@/lib/learning/actions";

export default async function StudentLearningPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; tab?: string; search?: string }>;
}) {
  const { type: filterType, tab: activeTab = "recommended", search } = await searchParams;

  const [programsRes, summaryRes] = await Promise.all([
    getLearningProgramsAction({
      program_type: filterType as "training" | "certification" | "workshop" | "mentorship" | undefined,
      search,
    }),
    getStudentLearningSummaryAction(),
  ]);

  if (!programsRes.success) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">
            Database Error: Failed to Load Learning Programs
          </AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {programsRes.error || "An unexpected error occurred while querying the learning catalog."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const allPrograms = programsRes.programs || [];
  const summary = summaryRes.summary || {
    totalEnrolled: 0,
    inProgress: 0,
    completed: 0,
    certificatesEarned: 0,
  };

  // Filter programs by tab
  let displayedPrograms = allPrograms;
  if (activeTab === "recommended") {
    displayedPrograms = allPrograms.filter((p) => p.relevance?.isRecommended);
  } else if (activeTab === "enrolled") {
    displayedPrograms = allPrograms.filter(
      (p) => p.studentEnrollment && p.studentEnrollment.status !== "completed"
    );
  } else if (activeTab === "completed") {
    displayedPrograms = allPrograms.filter(
      (p) => p.studentEnrollment && p.studentEnrollment.status === "completed"
    );
  }

  const typeTabs = [
    { label: "All Types", value: "all" },
    { label: "Training", value: "training" },
    { label: "Certification", value: "certification" },
    { label: "Workshops", value: "workshop" },
    { label: "Mentorship", value: "mentorship" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Hero */}
      <AyushHero
        badgeText="Competency Upskilling Pathways"
        title="Industry Learning & Skill Bridge"
        subtitle="Accelerate your clinical mastery with industry-sponsored masterclasses, GCP certifications, and laboratory workshops mapped directly to your AYUSH Skill Genome."
        actions={
          <Link href="/dashboard/student/skills">
            <Button variant="outline" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-emerald-600/40 text-xs rounded-xl font-bold">
              <Award className="h-3.5 w-3.5 mr-1.5 text-[#E6C687]" />
              <span>My Skill Genome</span>
            </Button>
          </Link>
        }
      />

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <AyushMetric
          label="Total Enrolled"
          value={summary.totalEnrolled}
          subtext="Active learning pathways"
          icon={<BookOpen className="h-5 w-5" />}
          accentColor="forest"
        />
        <AyushMetric
          label="In Progress"
          value={summary.inProgress}
          subtext="Course modules active"
          icon={<Clock className="h-5 w-5" />}
          accentColor="sage"
        />
        <AyushMetric
          label="Completed"
          value={summary.completed}
          subtext="Successfully finished"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accentColor="herbal"
        />
        <AyushMetric
          label="Certificates"
          value={summary.certificatesEarned}
          subtext="Earned credentials"
          icon={<Award className="h-5 w-5" />}
          accentColor="gold"
        />
      </div>

      {/* Navigation Tabs (Recommended / All / My Enrolled / Completed) */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto">
        <Link
          href={`/dashboard/student/learning?tab=recommended${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === "recommended"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-stone-600 hover:bg-[#FAF7F0]"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#E6C687]" />
            <span>Recommended for You</span>
          </span>
        </Link>

        <Link
          href={`/dashboard/student/learning?tab=all${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === "all"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-stone-600 hover:bg-[#FAF7F0]"
          }`}
        >
          <span>All Programs ({allPrograms.length})</span>
        </Link>

        <Link
          href={`/dashboard/student/learning?tab=enrolled${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === "enrolled"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-stone-600 hover:bg-[#FAF7F0]"
          }`}
        >
          <span>My Enrolled ({summary.totalEnrolled})</span>
        </Link>

        <Link
          href={`/dashboard/student/learning?tab=completed${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === "completed"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-stone-600 hover:bg-[#FAF7F0]"
          }`}
        >
          <span>Completed ({summary.completed})</span>
        </Link>
      </div>

      {/* Program Type Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {typeTabs.map((t) => {
          const isSelected = (!filterType && t.value === "all") || filterType === t.value;
          return (
            <Link
              key={t.value}
              href={`/dashboard/student/learning?tab=${activeTab}${t.value !== "all" ? `&type=${t.value}` : ""}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors border ${
                isSelected
                  ? "bg-emerald-100 text-[#0E382B] border-emerald-300"
                  : "bg-white text-stone-600 border-stone-200 hover:bg-[#FAF7F0]"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {/* Program Grid */}
      {displayedPrograms.length === 0 ? (
        <AyushEmptyState
          icon={<GraduationCap className="h-8 w-8" />}
          title="No learning programs found"
          description="No published programs match the current filter. Explore all programs to discover available skill-bridge opportunities."
          action={
            <Link href="/dashboard/student/learning?tab=all">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold rounded-xl">
                <span>View All Programs</span>
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedPrograms.map((prog) => {
            const relevance = prog.relevance;
            const enrollment = prog.studentEnrollment;

            return (
              <AyushCard
                key={prog.id}
                className="p-5 hover:shadow-md transition-shadow flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <AyushBadge variant="forest" size="sm" className="uppercase">
                      {prog.program_type}
                    </AyushBadge>

                    {enrollment ? (
                      <AyushBadge variant={enrollment.status === "completed" ? "gold" : "sage"} size="sm">
                        {enrollment.status.replace("_", " ")} ({enrollment.progress_percent}%)
                      </AyushBadge>
                    ) : relevance?.isRecommended ? (
                      <AyushBadge variant="gold" size="sm">
                        <Sparkles className="h-3 w-3 mr-0.5" /> Closes Skill Gap
                      </AyushBadge>
                    ) : relevance?.relevanceCategory === "ALREADY_STRONG" ? (
                      <AyushBadge variant="outline" size="sm">
                        Already Strong
                      </AyushBadge>
                    ) : null}
                  </div>

                  {/* Program Title & Company */}
                  <div>
                    <h3 className="text-sm font-bold text-[#14261C] group-hover:text-[#0E382B] transition-colors line-clamp-2">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-stone-500 flex items-center gap-1 mt-1">
                      <Building2 className="h-3 w-3 text-emerald-700 shrink-0" />
                      <span className="line-clamp-1">{prog.company_name || "AYUSH Industry Partner"}</span>
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                    {prog.description}
                  </p>

                  {/* Target Skills */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Target Competencies
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {prog.skills.slice(0, 2).map((s) => (
                        <AyushBadge
                          key={s.skill_id}
                          variant="parchment"
                          size="sm"
                        >
                          {s.skill?.name || "Skill"} &bull; {s.target_level}
                        </AyushBadge>
                      ))}
                      {prog.skills.length > 2 && (
                        <span className="text-[10px] text-stone-400 font-bold self-center">
                          +{prog.skills.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-2 border-t border-stone-100">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-stone-400" /> {prog.duration}
                    </span>
                    <span className="capitalize">{prog.delivery_mode.replace("_", "-")}</span>
                  </div>
                </div>

                {/* Card CTA */}
                <div className="pt-4 mt-2">
                  <Link href={`/dashboard/student/learning/${prog.id}`}>
                    <Button
                      size="sm"
                      className="w-full text-xs font-bold h-9 gap-1 shadow-xs rounded-xl bg-[#0E382B] hover:bg-[#184F3E] text-white"
                    >
                      <span>{enrollment ? "View My Progress" : "View Program"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </AyushCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
