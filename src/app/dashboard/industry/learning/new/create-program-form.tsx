"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createLearningProgramAction } from "@/lib/learning/actions";
import { DEMO_CANONICAL_SKILLS } from "@/lib/learning/learning-store";
import type { SkillLevel, ProgramType, ProgramDeliveryMode } from "@/types/domain";

export function CreateProgramForm() {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [programType, setProgramType] = React.useState<ProgramType>("training");
  const [domain, setDomain] = React.useState("Herbal Formulation & Pharmacology");
  const [deliveryMode, setDeliveryMode] = React.useState<ProgramDeliveryMode>("online");
  const [duration, setDuration] = React.useState("4 Weeks");
  const [capacity, setCapacity] = React.useState(40);
  const [certificateAvailable] = React.useState(true);

  // Mapped skills state
  const canonicalSkillsList = Object.values(DEMO_CANONICAL_SKILLS);
  const initialSkill = canonicalSkillsList[0];
  const [selectedSkills, setSelectedSkills] = React.useState<
    { skill_id: string; target_level: SkillLevel; importance: number; is_primary: boolean; learning_outcome: string }[]
  >([
    {
      skill_id: initialSkill ? initialSkill.id : "22222222-0000-0000-0000-000000000001",
      target_level: "advanced",
      importance: 5,
      is_primary: true,
      learning_outcome: "Master standardized protocol execution and clinical quality guidelines.",
    },
  ]);

  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleAddSkill = () => {
    const unselected = canonicalSkillsList.find(
      (cs) => !selectedSkills.some((s) => s.skill_id === cs.id)
    );
    if (unselected) {
      setSelectedSkills([
        ...selectedSkills,
        {
          skill_id: unselected.id,
          target_level: "intermediate",
          importance: 3,
          is_primary: false,
          learning_outcome: "",
        },
      ]);
    }
  };

  const handleRemoveSkill = (index: number) => {
    if (selectedSkills.length <= 1) return;
    setSelectedSkills(selectedSkills.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await createLearningProgramAction({
        title,
        description,
        program_type: programType,
        domain,
        delivery_mode: deliveryMode,
        duration,
        capacity,
        certificate_available: certificateAvailable,
        skills: selectedSkills,
      });

      if (res.success) {
        router.push("/dashboard/industry/learning");
      } else {
        setError(res.error || "Failed to create learning program.");
      }
    } catch {
      setError("An unexpected error occurred while saving the program.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
          {error}
        </div>
      )}

      {/* Program Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Program Information
        </h3>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Program Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Herbal Formulation & Standardized HPTLC Extraction Masterclass"
            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-[#0E382B]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Program Type</label>
            <select
              value={programType}
              onChange={(e) => setProgramType(e.target.value as ProgramType)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            >
              <option value="training">Training Program</option>
              <option value="certification">Certification Course</option>
              <option value="workshop">Interactive Workshop</option>
              <option value="mentorship">Industry Mentorship</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">AYUSH Domain</label>
            <input
              type="text"
              required
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Delivery Mode</label>
            <select
              value={deliveryMode}
              onChange={(e) => setDeliveryMode(e.target.value as ProgramDeliveryMode)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            >
              <option value="online">Online (Virtual)</option>
              <option value="on_site">On-Site (Facility / Hospital)</option>
              <option value="hybrid">Hybrid (Online + Lab Practicum)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Duration</label>
            <input
              type="text"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 4 Weeks or 3 Days"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Student Capacity</label>
            <input
              type="number"
              min={1}
              max={500}
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value) || 30)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Program Description & Overview *</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline course objectives, lab exposure, mentors, and expected student deliverables..."
            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-[#0E382B]"
          />
        </div>
      </div>

      {/* Mapped Canonical Competencies */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Mapped Canonical AYUSH Competencies
            </h3>
            <p className="text-[11px] text-slate-500">Skills students will develop and target proficiencies</p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddSkill}
            className="text-xs h-7 px-2.5 gap-1 font-semibold"
          >
            <Plus className="h-3 w-3" /> Add Skill
          </Button>
        </div>

        <div className="space-y-3">
          {selectedSkills.map((sk, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Canonical Skill</label>
                  <select
                    value={sk.skill_id}
                    onChange={(e) => {
                      const updated = [...selectedSkills];
                      if (updated[idx]) {
                        updated[idx].skill_id = e.target.value;
                        setSelectedSkills(updated);
                      }
                    }}
                    className="w-full text-xs p-2 rounded-md border border-slate-200 bg-white"
                  >
                    {canonicalSkillsList.map((cs) => (
                      <option key={cs.id} value={cs.id}>
                        {cs.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Target Proficiency</label>
                  <select
                    value={sk.target_level}
                    onChange={(e) => {
                      const updated = [...selectedSkills];
                      if (updated[idx]) {
                        updated[idx].target_level = e.target.value as SkillLevel;
                        setSelectedSkills(updated);
                      }
                    }}
                    className="w-full text-xs p-2 rounded-md border border-slate-200 bg-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Specific learning outcome (e.g. Master HPTLC active marker isolation)"
                  value={sk.learning_outcome}
                  onChange={(e) => {
                    const updated = [...selectedSkills];
                    if (updated[idx]) {
                      updated[idx].learning_outcome = e.target.value;
                      setSelectedSkills(updated);
                    }
                  }}
                  className="w-full text-xs p-1.5 rounded border border-slate-200 bg-white"
                />

                {selectedSkills.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(idx)}
                    className="text-red-600 hover:text-red-800 p-1.5 rounded shrink-0"
                    title="Remove skill"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit CTA */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="text-xs h-9 px-4"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-9 px-5 shadow-xs"
        >
          <span>{isLoading ? "Saving..." : "Save as Draft Program"}</span>
        </Button>
      </div>
    </form>
  );
}
