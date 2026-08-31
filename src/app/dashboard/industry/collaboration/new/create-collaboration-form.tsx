"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCollaborationOpportunityAction } from "@/lib/collaboration/actions";
import { DEMO_CANONICAL_SKILLS } from "@/lib/learning/learning-store";
import type {
  CollaborationType,
  SkillLevel,
} from "@/types/domain";

export function CreateCollaborationForm() {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [collaborationType, setCollaborationType] = React.useState<CollaborationType>("faculty_internship");
  const [domain, setDomain] = React.useState("Herbal Formulation & Pharmacology");
  const [deliveryMode, setDeliveryMode] = React.useState<"online" | "on_site" | "hybrid">("hybrid");
  const [duration, setDuration] = React.useState("6 Weeks");
  const [capacity, setCapacity] = React.useState(5);
  const [eligibilityDescription, setEligibilityDescription] = React.useState(
    "Open to AYUSH faculty members with teaching or laboratory research experience."
  );
  const [requiredQualification, setRequiredQualification] = React.useState("MD / MS (Ayurveda) or PhD");
  const [requiredDepartment, setRequiredDepartment] = React.useState("Dravyaguna / Kayachikitsa");
  const [minExperienceYears, setMinExperienceYears] = React.useState(2);

  // Mapped skills state
  const canonicalSkillsList = Object.values(DEMO_CANONICAL_SKILLS);
  const initialSkill = canonicalSkillsList[0];
  const [selectedSkills, setSelectedSkills] = React.useState<
    { skill_id: string; minimum_level: SkillLevel; importance: number; is_primary: boolean }[]
  >([
    {
      skill_id: initialSkill ? initialSkill.id : "22222222-0000-0000-0000-000000000001",
      minimum_level: "advanced",
      importance: 5,
      is_primary: true,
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
          minimum_level: "intermediate",
          importance: 3,
          is_primary: false,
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
      const res = await createCollaborationOpportunityAction({
        title,
        description,
        collaboration_type: collaborationType,
        domain,
        delivery_mode: deliveryMode,
        duration,
        capacity,
        eligibility_description: eligibilityDescription,
        required_qualification: requiredQualification,
        required_department: requiredDepartment,
        min_experience_years: minExperienceYears,
        skills: selectedSkills,
      });

      if (res.success) {
        router.push("/dashboard/industry/collaboration");
      } else {
        setError(res.error || "Failed to create collaboration opportunity.");
      }
    } catch {
      setError("An unexpected error occurred while saving the opportunity.");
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
          Collaboration Opportunity Details
        </h3>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Opportunity Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Faculty Research Residency in Phytochemical Standardization"
            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-[#0E382B]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Collaboration Type *</label>
            <select
              value={collaborationType}
              onChange={(e) => setCollaborationType(e.target.value as CollaborationType)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            >
              <option value="faculty_internship">Faculty Internship / Sabbatical</option>
              <option value="industrial_training">Industrial Training</option>
              <option value="fdp">Faculty Development Program (FDP)</option>
              <option value="consultancy">Consultancy Opportunity</option>
              <option value="research_collaboration">Collaborative Research</option>
              <option value="mentorship">Mentorship Initiative</option>
              <option value="workshop">Interactive Workshop</option>
              <option value="guest_lecture">Guest Lecture Series</option>
              <option value="innovation_challenge">Innovation Challenge</option>
              <option value="live_industry_project">Live Industry Project</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Domain / Focus Area *</label>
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
              onChange={(e) => setDeliveryMode(e.target.value as "online" | "on_site" | "hybrid")}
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
              placeholder="e.g. 6 Weeks or 3 Months"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Faculty Capacity</label>
            <input
              type="number"
              min={1}
              max={100}
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value) || 5)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Description & Objectives *</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline collaboration scope, joint research goals, laboratory access, and expected faculty deliverables..."
            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-[#0E382B]"
          />
        </div>
      </div>

      {/* Eligibility Parameters */}
      <div className="space-y-4 pt-2">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Deterministic Eligibility Criteria
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Min. Experience (Years)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={minExperienceYears}
              onChange={(e) => setMinExperienceYears(parseInt(e.target.value) || 0)}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Target Department</label>
            <input
              type="text"
              value={requiredDepartment}
              onChange={(e) => setRequiredDepartment(e.target.value)}
              placeholder="e.g. Dravyaguna / Kayachikitsa"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Required Qualification</label>
            <input
              type="text"
              value={requiredQualification}
              onChange={(e) => setRequiredQualification(e.target.value)}
              placeholder="e.g. MD (Ayurveda) / PhD"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Eligibility Notes</label>
          <input
            type="text"
            value={eligibilityDescription}
            onChange={(e) => setEligibilityDescription(e.target.value)}
            placeholder="e.g. Open to all recognized faculty in AYUSH universities"
            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
          />
        </div>
      </div>

      {/* Mapped Skills */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Mapped Canonical AYUSH Competencies
            </h3>
            <p className="text-[11px] text-slate-500">Skills and domains associated with this collaborative initiative</p>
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
              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3"
            >
              <div className="flex-1 space-y-1">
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

              <div className="w-36 space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-500">Target Proficiency</label>
                <select
                  value={sk.minimum_level}
                  onChange={(e) => {
                    const updated = [...selectedSkills];
                    if (updated[idx]) {
                      updated[idx].minimum_level = e.target.value as SkillLevel;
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

              {selectedSkills.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(idx)}
                  className="text-red-600 hover:text-red-800 p-1.5 rounded self-end mb-1"
                  title="Remove skill"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Submit Buttons */}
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
          <span>{isLoading ? "Saving..." : "Save Draft Opportunity"}</span>
        </Button>
      </div>
    </form>
  );
}
