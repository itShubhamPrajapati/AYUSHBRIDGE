import Link from "next/link";
import {
  FileCheck2,
  Clock,
  Award,
  Layers,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireRole } from "@/lib/auth/authorization";
import { getAssessmentsAction } from "@/lib/assessment/actions";

export default async function StudentAssessmentsPage() {
  await requireRole("student");
  const result = await getAssessmentsAction();

  if (!result.success) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">Database Error: Failed to Load Assessments</AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {result.error || "An unexpected error occurred while querying the assessment repository."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const assessments = result.data || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-slate-900">
              AYUSH Skill Assessments
            </h1>
            <Badge variant="default" className="text-xs bg-[#0E382B]">
              Evaluations Catalog
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Standardized, objective evaluations designed to measure canonical AYUSH capabilities and build your verified Skill Genome.
          </p>
        </div>

        <Link href="/dashboard/student/skills">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Award className="h-3.5 w-3.5 text-emerald-700" />
            <span>View My Skill Genome</span>
          </Button>
        </Link>
      </div>

      {/* Assessment Cards Grid / Empty State */}
      {assessments.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-dashed border-slate-300 p-8 space-y-3">
          <FileCheck2 className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-900">No active assessments found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are currently no active skill evaluations published in the database catalog.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {assessments.map((a) => {
            const hasAttempted = (a.user_attempts_count || 0) > 0;

            return (
              <Card
                key={a.id}
                className="flex flex-col justify-between border-slate-200 hover:border-emerald-500 transition-all shadow-xs hover:shadow-md rounded-xl overflow-hidden"
              >
                <CardHeader className="space-y-3 pb-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold text-[10px] uppercase tracking-wide mb-2">
                      Technical &bull; {a.career_role?.name || "AYUSH Standard"}
                    </span>
                    <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                      {a.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1.5 text-xs">
                      {hasAttempted && a.latest_percentage !== null ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span className="text-[11px] font-semibold text-emerald-700">
                            Completed ({a.latest_percentage}%)
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-slate-400" />
                          <span className="text-[11px] text-slate-500">Not Started</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <CardDescription className="text-xs leading-relaxed line-clamp-2 text-slate-600">
                    {a.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-0 space-y-4">
                  {/* 3-Col Stats Row */}
                  <div className="grid grid-cols-3 gap-1 border-y border-slate-100 py-3 text-center text-xs">
                    <div className="flex flex-col items-center justify-center border-r border-slate-100">
                      <Clock className="h-3.5 w-3.5 text-slate-400 mb-0.5" />
                      <span className="font-semibold text-slate-800 text-[11px]">{a.duration_minutes} min</span>
                    </div>
                    <div className="flex flex-col items-center justify-center border-r border-slate-100">
                      <Layers className="h-3.5 w-3.5 text-slate-400 mb-0.5" />
                      <span className="font-semibold text-slate-800 text-[11px]">{a.question_count} Qs</span>
                    </div>
                    <div className="flex flex-col items-center justify-center">
                      <Sparkles className="h-3.5 w-3.5 text-slate-400 mb-0.5" />
                      <span className="font-semibold text-slate-800 text-[11px]">{a.total_points} pts</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {hasAttempted ? (
                      <>
                        <Link href={`/dashboard/student/assessments/${a.id}/result`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full text-xs h-9 gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Result</span>
                          </Button>
                        </Link>
                        <Link href={`/dashboard/student/assessments/${a.id}`} className="flex-1">
                          <Button size="sm" className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs h-9 gap-1 shadow-xs font-semibold">
                            <span>Retake</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </>
                    ) : (
                      <Link href={`/dashboard/student/assessments/${a.id}`} className="w-full">
                        <Button size="sm" className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs h-9 gap-1.5 shadow-xs font-semibold">
                          <FileCheck2 className="h-3.5 w-3.5" />
                          <span>Start Assessment</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
