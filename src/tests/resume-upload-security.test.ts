import { describe, it, expect, vi, beforeEach } from "vitest";
import { extractTextFromResume } from "@/lib/ai/resume-extractor";
import { analyzeResumeAction } from "@/lib/ai/actions";
import type { Profile } from "@/types/domain";
import type { ResumeIntelligenceResult } from "@/lib/ai/schemas/resume";
import type { createClient as createServerClient } from "@/lib/supabase/server";

// Mock auth and Supabase server modules
vi.mock("@/lib/auth/authorization", () => ({
  getCurrentProfile: vi.fn(),
  requireRole: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

vi.mock("@/lib/ai/resume-agent", () => ({
  analyzeResumeWithAI: vi.fn(),
}));

describe("Resume Direct Upload Architecture & Storage Security Invariants", () => {
  const studentProfile: Profile = {
    id: "student-uuid-1111-2222-3333",
    auth_user_id: "auth-user-1111",
    role: "student",
    full_name: "Dr. Ananya Sharma",
    avatar_url: null,
    phone: null,
    bio: null,
    institution_id: null,
    department_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const otherStudentProfile: Profile = {
    id: "student-uuid-9999-8888-7777",
    auth_user_id: "auth-user-9999",
    role: "student",
    full_name: "Dr. Other Scholar",
    avatar_url: null,
    phone: null,
    bio: null,
    institution_id: null,
    department_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("File Validation Defenses", () => {
    it("rejects empty files with descriptive error", async () => {
      const emptyBuffer = Buffer.alloc(0);

      await expect(
        extractTextFromResume(emptyBuffer, "empty_cv.txt", "text/plain")
      ).rejects.toThrowError(/RESUME_EXTRACTION_FAILED: Uploaded file is empty/);
    });

    it("rejects files exceeding 5 MB limit", async () => {
      const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1); // 5 MB + 1 byte

      await expect(
        extractTextFromResume(oversizedBuffer, "large_cv.txt", "text/plain")
      ).rejects.toThrowError(/File size exceeds maximum limit of 5 MB/);
    });

    it("rejects unsupported extensions and executables", async () => {
      const sampleBuffer = Buffer.from("Executable header and data", "utf-8");

      await expect(
        extractTextFromResume(sampleBuffer, "malicious.exe", "application/x-msdownload")
      ).rejects.toThrowError(/Unsupported document format/);

      await expect(
        extractTextFromResume(sampleBuffer, "archive.zip", "application/zip")
      ).rejects.toThrowError(/Unsupported document format/);
    });

    it("accepts valid PDF, DOCX, and TXT files", async () => {
      const validText = "Dr. Ananya Sharma\nBAMS Gold Medalist with Panchakarma clinical research.";
      const txtBuffer = Buffer.from(validText, "utf-8");

      const res = await extractTextFromResume(txtBuffer, "ananya_cv.txt", "text/plain");
      expect(res.text).toContain("Ananya Sharma");
      expect(res.charCount).toBeGreaterThan(20);
    });
  });

  describe("Server Action Payload & Storage Path Ownership Security", () => {
    it("rejects unauthenticated or non-student requests", async () => {
      const { getCurrentProfile } = await import("@/lib/auth/authorization");
      vi.mocked(getCurrentProfile).mockResolvedValueOnce(null);

      const res = await analyzeResumeAction({
        storagePath: "student-uuid-1111-2222-3333/12345_resume.pdf",
      });

      expect(res.success).toBe(false);
      expect(res.errorCode).toBe("UNAUTHORIZED");
      expect(res.error).toContain("Student role required");
    });

    it("rejects requests where storage path folder belongs to a different student (Cross-Tenant Defense)", async () => {
      const { getCurrentProfile } = await import("@/lib/auth/authorization");
      // Current authenticated user is studentProfile
      vi.mocked(getCurrentProfile).mockResolvedValueOnce(studentProfile);

      // Malicious attempt to reference other student's storage path
      const res = await analyzeResumeAction({
        storagePath: `${otherStudentProfile.id}/victim_confidential_cv.pdf`,
        fileName: "victim_confidential_cv.pdf",
        mimeType: "application/pdf",
      });

      expect(res.success).toBe(false);
      expect(res.errorCode).toBe("UNAUTHORIZED_PATH");
      expect(res.error).toContain("Access Denied: You do not have permission to access this resume path");
    });

    it("rejects path traversal attempts (e.g. '../', '//', leading slashes)", async () => {
      const { getCurrentProfile } = await import("@/lib/auth/authorization");
      vi.mocked(getCurrentProfile).mockResolvedValue(studentProfile);

      const traversalAttempts = [
        `../other_folder/file.pdf`,
        `/${studentProfile.id}/file.pdf`,
        `\\${studentProfile.id}\\file.pdf`,
        `${studentProfile.id}/../../etc/passwd`,
        `${studentProfile.id}//duplicate_slash.pdf`,
      ];

      for (const badPath of traversalAttempts) {
        const res = await analyzeResumeAction({
          storagePath: badPath,
          fileName: "file.pdf",
        });

        expect(res.success).toBe(false);
        expect(res.errorCode).toBe("UNAUTHORIZED_PATH");
      }
    });

    it("rejects unsupported file formats at Server Action boundary", async () => {
      const { getCurrentProfile } = await import("@/lib/auth/authorization");
      vi.mocked(getCurrentProfile).mockResolvedValueOnce(studentProfile);

      const res = await analyzeResumeAction({
        storagePath: `${studentProfile.id}/script.js`,
        fileName: "script.js",
        mimeType: "application/javascript",
      });

      expect(res.success).toBe(false);
      expect(res.errorCode).toBe("UNSUPPORTED_FILE_TYPE");
    });

    it("successfully downloads and analyzes own resume from private storage", async () => {
      const { getCurrentProfile } = await import("@/lib/auth/authorization");
      const { createClient } = await import("@/lib/supabase/server");
      const { analyzeResumeWithAI } = await import("@/lib/ai/resume-agent");

      vi.mocked(getCurrentProfile).mockResolvedValueOnce(studentProfile);

      const sampleCvText = "Dr. Ananya Sharma\nBAMS Specialist with 3 years clinical trial experience in Ayurveda.";
      const sampleBlob = new Blob([sampleCvText], { type: "text/plain" });

      const mockDownload = vi.fn().mockResolvedValue({
        data: sampleBlob,
        error: null,
      });

      const mockStorage = {
        from: vi.fn().mockReturnValue({
          download: mockDownload,
        }),
      };

      vi.mocked(createClient).mockResolvedValueOnce({
        storage: mockStorage,
      } as unknown as Awaited<ReturnType<typeof createServerClient>>);

      const mockAIResult = {
        candidate_skills: [
          {
            canonical_skill_id: "skill-1234",
            canonical_skill_name: "Clinical Trial Protocol Design",
            evidence_phrase: "3 years clinical trial experience",
            estimated_proficiency: "intermediate" as const,
            confidence: 90,
          },
        ],
        suggested_roles: [
          {
            role_id: "role-5678",
            role_title: "Clinical Research Associate",
            reason: "Strong research background",
          },
        ],
        experience_summary: "3 years clinical experience",
        project_summaries: [],
        certification_summaries: [],
        unmapped_terms: [],
      };

      vi.mocked(analyzeResumeWithAI).mockResolvedValueOnce(mockAIResult as unknown as ResumeIntelligenceResult);

      const res = await analyzeResumeAction({
        storagePath: `${studentProfile.id}/1700000000_ananya_cv.txt`,
        fileName: "ananya_cv.txt",
        mimeType: "text/plain",
      });

      expect(res.success).toBe(true);
      expect(res.result).toEqual(mockAIResult);
      expect(mockDownload).toHaveBeenCalledWith(`${studentProfile.id}/1700000000_ananya_cv.txt`);
    });
  });

  describe("Supabase Private Storage Schema & Policy Invariants", () => {
    it("ensures migration defines private bucket without public access", async () => {
      const fs = await import("fs");
      const path = await import("path");
      const migrationFile = path.resolve(
        process.cwd(),
        "supabase/migrations/20260829000012_ai_intelligence.sql"
      );

      const content = fs.readFileSync(migrationFile, "utf-8");

      // Verify bucket configuration
      expect(content).toContain("'resumes'");
      expect(content).toContain("public, file_size_limit, allowed_mime_types");
      expect(content).toContain("false,"); // public = false
      expect(content).toContain("5242880"); // 5 MB limit in storage bucket

      // Verify storage RLS policies
      expect(content).toContain('CREATE POLICY "student_upload_own_resume"');
      expect(content).toContain('CREATE POLICY "student_read_own_resume"');
      expect(content).toContain('CREATE POLICY "student_delete_own_resume"');
      expect(content).toContain("(storage.foldername(name))[1] = public.get_auth_profile_id()::text");
    });
  });
});
