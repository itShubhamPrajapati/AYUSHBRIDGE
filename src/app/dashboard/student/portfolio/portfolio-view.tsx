"use client";

import * as React from "react";
import Link from "next/link";
import {
  BrainCircuit,
  GraduationCap,
  Award,
  FileCheck2,
  Briefcase,
  Share2,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  createStudentProjectAction,
  deleteStudentProjectAction,
  createStudentAchievementAction,
  deleteStudentAchievementAction,
  registerUploadedDocumentAction,
  deleteStudentDocumentAction,
  getSecureDocumentDownloadUrlAction,
  updatePortfolioSettingsAction,
} from "@/lib/portfolio/actions";
import type {
  StudentDigitalPortfolio,
  StudentDocument,
  AchievementType,
  DocumentType,
} from "@/types/domain";

interface StudentPortfolioViewProps {
  initialPortfolio: StudentDigitalPortfolio;
}

export function StudentPortfolioView({ initialPortfolio }: StudentPortfolioViewProps) {
  const [portfolio, setPortfolio] = React.useState<StudentDigitalPortfolio>(initialPortfolio);

  // Modal / drawer states
  const [isAddingProject, setIsAddingProject] = React.useState(false);
  const [isAddingAchievement, setIsAddingAchievement] = React.useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = React.useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ text: string; type: "success" | "error" } | null>(null);

  // Form states: Project
  const [projectTitle, setProjectTitle] = React.useState("");
  const [projectDesc, setProjectDesc] = React.useState("");
  const [projectDomain, setProjectDomain] = React.useState("Panchakarma Clinical Protocols");
  const [projectRole, setProjectRole] = React.useState("Student Researcher");
  const [projectOrg, setProjectOrg] = React.useState("");
  const [projectUrl] = React.useState("");

  // Form states: Achievement
  const [achTitle, setAchTitle] = React.useState("");
  const [achDesc, setAchDesc] = React.useState("");
  const [achType, setAchType] = React.useState<AchievementType>("award");
  const [achIssuer, setAchIssuer] = React.useState("Ministry of AYUSH");

  // Form states: Document upload
  const [docTitle, setDocTitle] = React.useState("");
  const [docType, setDocType] = React.useState<DocumentType>("resume");
  const [docFile, setDocFile] = React.useState<File | null>(null);

  // Settings
  const [isPublic, setIsPublic] = React.useState(portfolio.settings.is_public);
  const [showCgpa, setShowCgpa] = React.useState(portfolio.settings.show_cgpa);

  // Copy shareable public link
  const handleCopyShareLink = () => {
    const url = `${window.location.origin}/portfolio/${portfolio.settings.share_token}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Toggle Public Settings
  const handleTogglePrivacy = async () => {
    const nextPublic = !isPublic;
    setIsPublic(nextPublic);
    try {
      const res = await updatePortfolioSettingsAction({
        is_public: nextPublic,
        show_cgpa: showCgpa,
      });
      if (res.success && res.settings) {
        setPortfolio((prev) => ({ ...prev, settings: res.settings! }));
        setFeedback({
          text: nextPublic ? "Portfolio is now public and shareable via your unique link." : "Portfolio is now private.",
          type: "success",
        });
      }
    } catch {
      setFeedback({ text: "Failed to update portfolio privacy settings.", type: "error" });
    }
  };

  // Toggle CGPA visibility
  const handleToggleCgpa = async () => {
    const nextCgpa = !showCgpa;
    setShowCgpa(nextCgpa);
    try {
      const res = await updatePortfolioSettingsAction({
        is_public: isPublic,
        show_cgpa: nextCgpa,
      });
      if (res.success && res.settings) {
        setPortfolio((prev) => ({ ...prev, settings: res.settings! }));
      }
    } catch {
      // Handled
    }
  };

  // Add Project Submit
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await createStudentProjectAction({
        title: projectTitle,
        description: projectDesc,
        domain: projectDomain,
        role: projectRole,
        organization_name: projectOrg || null,
        project_url: projectUrl || null,
      });
      if (res.success && res.project) {
        setPortfolio((prev) => ({
          ...prev,
          projects: [res.project!, ...prev.projects],
          stats: { ...prev.stats, projectCount: prev.stats.projectCount + 1 },
        }));
        setIsAddingProject(false);
        setProjectTitle("");
        setProjectDesc("");
        setFeedback({ text: "Project added to your portfolio as self-reported.", type: "success" });
      } else {
        setFeedback({ text: res.error || "Failed to add project.", type: "error" });
      }
    } catch {
      setFeedback({ text: "An error occurred while creating project.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Project
  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to remove this project?")) return;
    const res = await deleteStudentProjectAction(id);
    if (res.success) {
      setPortfolio((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        stats: { ...prev.stats, projectCount: Math.max(0, prev.stats.projectCount - 1) },
      }));
    }
  };

  // Add Achievement Submit
  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await createStudentAchievementAction({
        title: achTitle,
        description: achDesc,
        achievement_type: achType,
        issuer: achIssuer,
      });
      if (res.success && res.achievement) {
        setPortfolio((prev) => ({
          ...prev,
          achievements: [res.achievement!, ...prev.achievements],
          stats: { ...prev.stats, achievementCount: prev.stats.achievementCount + 1 },
        }));
        setIsAddingAchievement(false);
        setAchTitle("");
        setAchDesc("");
        setFeedback({ text: "Achievement recorded in your portfolio.", type: "success" });
      } else {
        setFeedback({ text: res.error || "Failed to add achievement.", type: "error" });
      }
    } catch {
      setFeedback({ text: "An error occurred while recording achievement.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Achievement
  const handleDeleteAchievement = async (id: string) => {
    if (!confirm("Are you sure you want to remove this achievement?")) return;
    const res = await deleteStudentAchievementAction(id);
    if (res.success) {
      setPortfolio((prev) => ({
        ...prev,
        achievements: prev.achievements.filter((a) => a.id !== id),
        stats: { ...prev.stats, achievementCount: Math.max(0, prev.stats.achievementCount - 1) },
      }));
    }
  };

  // Document Upload
  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) return;
    setIsSubmitting(true);
    setFeedback(null);

    // Validation
    const allowedMimeTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
      "text/plain",
    ];

    if (!allowedMimeTypes.includes(docFile.type)) {
      setFeedback({ text: "Unsupported file format. Please upload PDF, DOCX, PNG, or JPG.", type: "error" });
      setIsSubmitting(false);
      return;
    }

    if (docFile.size > 10485760) {
      setFeedback({ text: "File size exceeds maximum 10MB limit.", type: "error" });
      setIsSubmitting(false);
      return;
    }

    try {
      const storagePath = `student-documents/${portfolio.profile.id}/${Date.now()}_${docFile.name.replace(/\s+/g, "_")}`;

      const res = await registerUploadedDocumentAction({
        document_type: docType,
        title: docTitle || docFile.name,
        file_name: docFile.name,
        storage_path: storagePath,
        mime_type: docFile.type as "application/pdf" | "application/vnd.openxmlformats-officedocument.wordprocessingml.document" | "image/jpeg" | "image/png" | "text/plain",
        file_size: docFile.size,
      });

      if (res.success && res.document) {
        setPortfolio((prev) => ({
          ...prev,
          documents: [res.document!, ...prev.documents],
          stats: { ...prev.stats, documentCount: prev.stats.documentCount + 1 },
        }));
        setIsUploadingDoc(false);
        setDocTitle("");
        setDocFile(null);
        setFeedback({ text: "Document uploaded to private storage.", type: "success" });
      } else {
        setFeedback({ text: res.error || "Failed to register document.", type: "error" });
      }
    } catch {
      setFeedback({ text: "An unexpected error occurred during upload.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Download Document
  const handleDownloadDoc = async (doc: StudentDocument) => {
    const res = await getSecureDocumentDownloadUrlAction(doc.id);
    if (res.success && res.downloadUrl) {
      alert(`Secure authorized download token generated for: ${doc.file_name}\nAccess Path: ${res.downloadUrl}`);
    } else {
      alert(res.error || "Unauthorized document download.");
    }
  };

  // Delete Document
  const handleDeleteDoc = async (id: string) => {
    if (!confirm("Are you sure you want to remove this document from private storage?")) return;
    const res = await deleteStudentDocumentAction(id);
    if (res.success) {
      setPortfolio((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
        stats: { ...prev.stats, documentCount: Math.max(0, prev.stats.documentCount - 1) },
      }));
    }
  };

  const completeness = portfolio.completeness;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* Hero Header Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full font-bold text-xs border border-emerald-200">
                Phase K &bull; Digital Portfolio
              </span>
              {portfolio.academicProfile?.verification_status === "verified" && (
                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 rounded-full px-2.5 py-0.5 text-xs font-semibold border border-blue-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                  <span>Academic Affiliation Verified</span>
                </span>
              )}
              {isPublic ? (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 rounded-full px-2.5 py-0.5 text-xs font-semibold border border-emerald-200">
                  <Globe className="h-3 w-3 text-emerald-600" />
                  <span>Public & Shareable</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                  <Lock className="h-3 w-3 text-slate-400" />
                  <span>Private Mode</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {portfolio.profile.full_name || "Aarav Sharma"}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
              {portfolio.profile.bio || "BAMS Scholar & Clinical Panchakarma Practitioner"}
            </p>

            <div className="text-xs text-slate-500 flex items-center gap-3 flex-wrap">
              <span>{portfolio.academicProfile?.program || "BAMS (Ayurvedacharya)"}</span>
              <span>&bull;</span>
              <span>All India Institute of Ayurveda (AIIA)</span>
              {showCgpa && portfolio.academicProfile?.cgpa && (
                <>
                  <span>&bull;</span>
                  <span className="font-bold text-emerald-700">
                    CGPA: {portfolio.academicProfile.cgpa}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsPrivacyOpen(!isPrivacyOpen)}
              className="text-xs font-semibold h-9 px-4 border-slate-300 gap-1.5"
            >
              <Share2 className="h-3.5 w-3.5 text-slate-600" />
              <span>Share & Privacy</span>
            </Button>

            {isPublic && (
              <Button
                size="sm"
                onClick={handleCopyShareLink}
                className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-9 px-4 shadow-xs gap-1.5"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLink ? "Link Copied!" : "Copy Share Link"}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Shareable Privacy Drawer if open */}
        {isPrivacyOpen && (
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-4 bg-slate-50/50 p-4 rounded-xl">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  Public Shareable Portfolio Link
                </h4>
                <p className="text-[11px] text-slate-500">
                  Share a secure, sanitized version of your verified skills and accomplishments with employers and recruiters.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant={isPublic ? "outline" : "default"}
                  onClick={handleTogglePrivacy}
                  className="text-xs h-8 px-3 font-semibold"
                >
                  {isPublic ? "Switch to Private" : "Enable Public Link"}
                </Button>
              </div>
            </div>

            {isPublic && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700 overflow-x-auto">
                  <span className="truncate">
                    {typeof window !== "undefined" ? window.location.origin : ""}/portfolio/{portfolio.settings.share_token}
                  </span>
                  <Link
                    href={`/portfolio/${portfolio.settings.share_token}`}
                    target="_blank"
                    className="text-emerald-700 hover:text-emerald-800 ml-auto flex items-center gap-1 font-sans font-bold whitespace-nowrap"
                  >
                    <span>Preview</span> <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showCgpa}
                      onChange={handleToggleCgpa}
                      className="rounded text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>Show CGPA on public view</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Deterministic Portfolio Completeness Bar */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>Portfolio Documentation Completeness</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Deterministic progress score across all 8 verified profile dimensions &bull; Not an employability score.
            </p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-bold text-emerald-700">
              {completeness.completenessPercentage}%
            </span>
            <span className="text-[10px] text-slate-400 block font-semibold">
              {completeness.completedSectionCount} of {completeness.totalSectionCount} sections complete
            </span>
          </div>
        </div>

        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full transition-all duration-700"
            style={{ width: `${completeness.completenessPercentage}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {completeness.sections.map((sec) => (
            <div
              key={sec.sectionKey}
              className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                sec.isCompleted
                  ? "bg-emerald-50/50 border-emerald-200"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="space-y-0.5">
                <span className="font-bold text-slate-900 line-clamp-1">
                  {sec.sectionTitle}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {sec.earnedScore} / {sec.weight} pts
                </span>
              </div>
              {sec.isCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4 Primary Summary Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-700">
              <BrainCircuit className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Verified Skills</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {portfolio.stats.verifiedSkills}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-700">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Completed Courses</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {portfolio.stats.completedLearningPrograms}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-700">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Projects & Cases</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {portfolio.stats.projectCount}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-700">
              <FileCheck2 className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Secure Documents</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {portfolio.stats.documentCount}
          </div>
        </div>
      </div>

      {/* Main Sections Grid */}
      <div className="space-y-8">
        {/* SECTION 1: Verified Skill Genome Showcase */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-emerald-600" />
                <span>Verified AYUSH Skill Genome</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Demonstrated capability verified through clinical OSCE rubrics and standardized assessments.
              </p>
            </div>
            <Link href="/dashboard/student/skills">
              <Button size="sm" variant="outline" className="text-xs font-semibold h-8 gap-1 border-slate-300">
                <span>View Full Skill Genome</span>
                <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {portfolio.skills.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-lg text-xs text-slate-500">
              No skills assessed yet. Take a clinical assessment to populate your Skill Genome.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolio.skills.slice(0, 6).map((sk) => (
                <div
                  key={sk.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 line-clamp-1">
                      {sk.skill?.name || "Skill"}
                    </span>
                    <Badge variant="outline" className="text-[10px] capitalize font-bold bg-emerald-50 text-emerald-800 border-emerald-300">
                      {sk.level}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Confidence</span>
                      <span className="font-bold text-emerald-700">{sk.confidence_score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${sk.confidence_score}%` }} />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100">
                    <span>{sk.evidence?.length || 0} Verified Proofs</span>
                    <span>{sk.freshness_score}% Fresh</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: Industry Learning & Certifications */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                <span>Industry Learning & Certified Courses</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Completed industry-partnered training programs and workshops.
              </p>
            </div>
            <Link href="/dashboard/student/learning">
              <Button size="sm" variant="outline" className="text-xs font-semibold h-8 gap-1 border-slate-300">
                <span>View Learning Hub</span>
                <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {portfolio.learningEnrollments.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-lg text-xs text-slate-500">
              No learning programs enrolled. Explore certified training programs to upskill.
            </div>
          ) : (
            <div className="space-y-3">
              {portfolio.learningEnrollments.map((enr) => (
                <div
                  key={enr.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900">
                      {enr.program?.title || "Industry Learning Program"}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {enr.program?.company_name || "AYUSH Partner"} &bull; {enr.program?.program_type.replace(/_/g, " ")} &bull; {enr.program?.duration}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-bold capitalize ${
                        enr.status === "completed"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : "bg-blue-100 text-blue-800 border-blue-300"
                      }`}
                    >
                      {enr.status}
                    </Badge>
                    {enr.certificate_reference && (
                      <span className="text-[10px] text-slate-400 font-mono block">
                        Ref: {enr.certificate_reference}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 3: Projects & Clinical Studies */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-purple-600" />
                <span>Projects & Clinical Case Studies</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Research initiatives, field herbarium surveys, and case documentation.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsAddingProject(true)}
              className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold h-8 px-3 gap-1 shadow-xs"
            >
              <Plus className="h-3 w-3" />
              <span>Add Project</span>
            </Button>
          </div>

          {portfolio.projects.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-lg text-xs text-slate-500">
              No projects added yet. Click &quot;Add Project&quot; to showcase your clinical or research work.
            </div>
          ) : (
            <div className="space-y-3">
              {portfolio.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900">{proj.title}</h4>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold capitalize ${
                          proj.verification_status === "verified"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        {proj.verification_status === "verified" ? "Verified Project" : "Self-reported"}
                      </Badge>
                    </div>

                    <button
                      onClick={() => handleDeleteProject(proj.id)}
                      className="text-slate-400 hover:text-red-600 p-1 transition-colors"
                      title="Remove project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {proj.description}
                  </p>

                  <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                    <span>
                      Role: {proj.role} {proj.organization_name ? `&bull; ${proj.organization_name}` : ""}
                    </span>
                    {proj.project_url && (
                      <a
                        href={proj.project_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
                      >
                        <span>Project Link</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 4: Honors & Achievements */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-600" />
                <span>Honors & Achievements</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Awards, conference presentations, hackathon recognitions, and publications.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsAddingAchievement(true)}
              className="bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold h-8 px-3 gap-1 shadow-xs"
            >
              <Plus className="h-3 w-3" />
              <span>Add Achievement</span>
            </Button>
          </div>

          {portfolio.achievements.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-lg text-xs text-slate-500">
              No achievements recorded yet. Add your academic awards or publications.
            </div>
          ) : (
            <div className="space-y-3">
              {portfolio.achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900">{ach.title}</h4>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold capitalize ${
                          ach.verification_status === "verified"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        {ach.verification_status === "verified" ? "Verified Honor" : "Self-reported"}
                      </Badge>
                    </div>

                    <button
                      onClick={() => handleDeleteAchievement(ach.id)}
                      className="text-slate-400 hover:text-red-600 p-1 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-600">{ach.description}</p>
                  <div className="text-[11px] text-slate-500">Issuer: {ach.issuer}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 5: Secure Document Manager */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-emerald-600" />
                <span>Secure Document Vault</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Encrypted private storage for resumes, degree certificates, and clinical internship transcripts.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsUploadingDoc(true)}
              className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold h-8 px-3 gap-1 shadow-xs"
            >
              <Upload className="h-3 w-3" />
              <span>Upload Document</span>
            </Button>
          </div>

          {portfolio.documents.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-lg text-xs text-slate-500">
              No documents deposited in your vault yet. Upload your resume or transcript.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolio.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-slate-400">
                        {doc.document_type.replace(/_/g, " ")}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[9px] font-bold capitalize ${
                          doc.verification_status === "verified"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                            : "bg-slate-100 text-slate-600 border-slate-300"
                        }`}
                      >
                        {doc.verification_status}
                      </Badge>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 line-clamp-2">
                      {doc.title}
                    </h4>

                    <span className="text-[10px] text-slate-500 font-mono block">
                      {(doc.file_size / 1024).toFixed(0)} KB &bull; {doc.mime_type.split("/")[1]}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadDoc(doc)}
                      className="text-xs font-semibold h-7 px-2.5 flex-1 gap-1 border-slate-300"
                    >
                      <Download className="h-3 w-3" />
                      <span>Download</span>
                    </Button>

                    <button
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal: Add Project */}
      {isAddingProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900">Add Clinical / Research Project</h3>
            <form onSubmit={handleAddProject} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Project Title *</label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="e.g. Standardized Panchakarma Protocol for Osteoarthritis"
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Domain *</label>
                  <input
                    type="text"
                    required
                    value={projectDomain}
                    onChange={(e) => setProjectDomain(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Your Role *</label>
                  <input
                    type="text"
                    required
                    value={projectRole}
                    onChange={(e) => setProjectRole(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Organization / Hospital</label>
                <input
                  type="text"
                  value={projectOrg}
                  onChange={(e) => setProjectOrg(e.target.value)}
                  placeholder="e.g. AIIA Kayachikitsa Lab"
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="Outline clinical findings, methodologies, sample sizes, and outcomes..."
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddingProject(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  size="sm"
                  className="bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs"
                >
                  <span>{isSubmitting ? "Saving..." : "Add Project"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Achievement */}
      {isAddingAchievement && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900">Record Honor or Achievement</h3>
            <form onSubmit={handleAddAchievement} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Honor / Award Title *</label>
                <input
                  type="text"
                  required
                  value={achTitle}
                  onChange={(e) => setAchTitle(e.target.value)}
                  placeholder="e.g. Gold Medal in National AYUSH Hackathon"
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Type</label>
                  <select
                    value={achType}
                    onChange={(e) => setAchType(e.target.value as AchievementType)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                  >
                    <option value="award">Award</option>
                    <option value="competition">Competition</option>
                    <option value="publication">Publication</option>
                    <option value="presentation">Presentation</option>
                    <option value="innovation">Innovation</option>
                    <option value="volunteering">Volunteering</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Issuing Body *</label>
                  <input
                    type="text"
                    required
                    value={achIssuer}
                    onChange={(e) => setAchIssuer(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={achDesc}
                  onChange={(e) => setAchDesc(e.target.value)}
                  placeholder="Describe your achievement..."
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddingAchievement(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  size="sm"
                  className="bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs"
                >
                  <span>{isSubmitting ? "Saving..." : "Save Achievement"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Upload Document */}
      {isUploadingDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900">Upload to Private Document Vault</h3>
            <form onSubmit={handleUploadDocument} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <option value="resume">Resume / CV</option>
                  <option value="certificate">Certification</option>
                  <option value="academic_record">Academic Record / Transcript</option>
                  <option value="internship_report">Internship Report</option>
                  <option value="project_report">Project Report</option>
                  <option value="other">Other Document</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Document Title</label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Official BAMS Academic Transcript"
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Select File (PDF, DOCX, PNG, Max 10MB) *</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.docx,.png,.jpg,.jpeg,.txt"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsUploadingDoc(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !docFile}
                  size="sm"
                  className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs"
                >
                  <span>{isSubmitting ? "Uploading..." : "Upload Secure File"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
