"use client";

import * as React from "react";
import { Sparkles, RefreshCw, AlertCircle, Award, AlertTriangle, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAIMatchExplanationAction } from "@/lib/ai/actions";
import type { AIMatchExplanationResult } from "@/lib/ai/schemas/match-explanation";

interface AIMatchCardProps {
  opportunityId: string;
}

export function AIMatchCard({ opportunityId }: AIMatchCardProps) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [aiExplanation, setAiExplanation] = React.useState<AIMatchExplanationResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    const res = await getAIMatchExplanationAction(opportunityId);
    setIsGenerating(false);

    if (res.success && res.explanation) {
      setAiExplanation(res.explanation);
    } else {
      setError(res.error || "Failed to generate AI match explanation");
    }
  };

  return (
    <div className="rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50/70 via-emerald-50/50 to-slate-50 p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-900">
              DeepSeek AI Match Synthesis
            </h3>
            <p className="text-[11px] text-slate-500">
              Generate narrative feedback over your deterministic match breakdown
            </p>
          </div>
        </div>

        {!aiExplanation && (
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold self-start sm:self-auto"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-3 w-3 mr-1.5 animate-spin" />
                Synthesizing Insights...
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3 mr-1.5" />
                Generate AI Narrative
              </>
            )}
          </Button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2 border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {aiExplanation && (
        <div className="space-y-4 pt-2 border-t border-teal-200/60 text-xs">
          {/* Executive Summary */}
          <div className="bg-white/80 p-3.5 rounded-lg border border-teal-100">
            <span className="font-bold text-slate-900 block mb-1">
              Alignment Summary:
            </span>
            <p className="text-slate-700 leading-relaxed">
              {aiExplanation.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* AI Highlighted Strengths */}
            <div className="bg-white/80 p-3 rounded-lg border border-teal-100 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                <Award className="h-3.5 w-3.5" />
                <span>Verified Match Strengths</span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-700">
                {aiExplanation.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* AI Highlighted Gaps */}
            <div className="bg-white/80 p-3 rounded-lg border border-teal-100 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Identified Priority Gaps</span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-700">
                {aiExplanation.gaps.map((g, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* AI Recommended Next Action */}
          <div className="bg-teal-900 text-white p-3 rounded-lg flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-teal-300 shrink-0" />
              <span className="text-[11px] font-medium">
                <strong>Next Best Action:</strong> {aiExplanation.recommended_next_action}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="text-[10px] h-6 px-2 text-white border-white/30 hover:bg-white/10 shrink-0"
            >
              <RefreshCw className={`h-2.5 w-2.5 mr-1 ${isGenerating ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
