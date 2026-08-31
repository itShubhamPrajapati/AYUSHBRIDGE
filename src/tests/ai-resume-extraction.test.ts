import { describe, it, expect } from "vitest";
import { extractTextFromResume } from "@/lib/ai/resume-extractor";

describe("Resume Document Text Extraction", () => {
  it("extracts text from plain text (.txt) files", async () => {
    const rawContent = "Dr. Aryan Varma\nBAMS Graduate with 2 years clinical research experience in GCP.";
    const buffer = Buffer.from(rawContent, "utf-8");

    const result = await extractTextFromResume(buffer, "resume.txt", "text/plain");

    expect(result.text).toContain("Dr. Aryan Varma");
    expect(result.text).toContain("clinical research experience");
    expect(result.charCount).toBeGreaterThan(20);
  });

  it("rejects empty files with descriptive error", async () => {
    const emptyBuffer = Buffer.alloc(0);

    await expect(
      extractTextFromResume(emptyBuffer, "empty.txt", "text/plain")
    ).rejects.toThrowError(/RESUME_EXTRACTION_FAILED: Uploaded file is empty/);
  });

  it("rejects files exceeding 5 MB limit", async () => {
    const hugeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6 MB

    await expect(
      extractTextFromResume(hugeBuffer, "large.txt", "text/plain")
    ).rejects.toThrowError(/exceeds maximum limit of 5 MB/);
  });

  it("rejects unsupported executable or binary files", async () => {
    const binBuffer = Buffer.from("MZ binary executable content", "utf-8");

    await expect(
      extractTextFromResume(binBuffer, "file.exe", "application/x-msdownload")
    ).rejects.toThrowError(/Unsupported document format/);
  });
});
