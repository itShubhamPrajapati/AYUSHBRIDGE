"use client";

import * as React from "react";
import { Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  publishLearningProgramAction,
  closeLearningProgramAction,
} from "@/lib/learning/actions";
import type { LearningProgramWithSkills } from "@/types/domain";

export function IndustryProgramControls({ program }: { program: LearningProgramWithSkills }) {
  const [status, setStatus] = React.useState(program.status);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handlePublish = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await publishLearningProgramAction(program.id);
      if (res.success && res.program) {
        setStatus(res.program.status);
      } else {
        setError(res.error || "Failed to publish program.");
      }
    } catch {
      setError("An error occurred while publishing.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = async () => {
    if (!confirm("Are you sure you want to close registrations for this program?")) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await closeLearningProgramAction(program.id);
      if (res.success && res.program) {
        setStatus(res.program.status);
      } else {
        setError(res.error || "Failed to close program.");
      }
    } catch {
      setError("An error occurred while closing.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      {error && <div className="text-[11px] text-red-600">{error}</div>}

      <div className="flex items-center gap-2">
        {status === "draft" && (
          <Button
            size="sm"
            onClick={handlePublish}
            disabled={isLoading}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold h-8 gap-1"
          >
            <Globe className="h-3 w-3" />
            <span>{isLoading ? "Publishing..." : "Publish Program"}</span>
          </Button>
        )}

        {status === "published" && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
            className="w-full text-xs font-semibold h-8 text-slate-700 hover:bg-slate-50 gap-1 border-slate-300"
          >
            <Lock className="h-3 w-3" />
            <span>{isLoading ? "Closing..." : "Close Registrations"}</span>
          </Button>
        )}

        {status === "closed" && (
          <span className="text-xs text-slate-400 font-medium italic block text-center w-full">
            Registrations closed
          </span>
        )}
      </div>
    </div>
  );
}
