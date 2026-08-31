import type { LMSAdapter, ExternalCourseDTO, ExternalEnrollmentDTO, ProviderHealthCheckResult } from "../adapter-contract";

/**
 * Demo LMS Adapter: Simulates SWAYAM / NPTEL AYUSH Learning Platform
 * Clearly labeled: "DEMO INTEGRATION — SIMULATED PROVIDER"
 */
export class DemoLearningPlatformAdapter implements LMSAdapter {
  public readonly providerName = "SWAYAM / NPTEL AYUSH Portal (Demo)";
  public readonly isDemo = true;

  public async connect(): Promise<{ connected: boolean; message?: string }> {
    return {
      connected: true,
      message: "Connected to SWAYAM/NPTEL AYUSH demo API gateway.",
    };
  }

  public async healthCheck(): Promise<ProviderHealthCheckResult> {
    return {
      healthy: true,
      latencyMs: 42,
      version: "v2.4-ayush-demo",
      message: "SWAYAM gateway operational (Demo mode).",
    };
  }

  public async fetchCourses(): Promise<ExternalCourseDTO[]> {
    return [
      {
        externalId: "SWAYAM-AYU-101",
        title: "Standardized Panchakarma Clinical Protocols & Safety",
        providerName: "All India Institute of Ayurveda via SWAYAM",
        description: "Comprehensive 8-week course covering pre-operative Snehapana, main operative Virechana/Vamana, and post-operative Samsarjana Krama.",
        skillsTaught: ["Panchakarma Protocol Administration", "Clinical Assessment"],
        durationWeeks: 8,
        courseUrl: "https://swayam.gov.in/ayush-panchakarma",
        isCertified: true,
      },
      {
        externalId: "SWAYAM-AYU-202",
        title: "ICMR-AYUSH Good Clinical Practice (GCP) & Ethical Standards",
        providerName: "National Institute of Ayurveda via NPTEL",
        description: "Regulatory compliance, informed consent documentation, and trial monitoring under AYUSH-GCP guidelines.",
        skillsTaught: ["AYUSH GCP Compliance & Ethics", "Regulatory Affairs"],
        durationWeeks: 6,
        courseUrl: "https://nptel.ac.in/ayush-gcp",
        isCertified: true,
      },
    ];
  }

  public async fetchEnrollments(courseId?: string): Promise<ExternalEnrollmentDTO[]> {
    const allEnrollments: ExternalEnrollmentDTO[] = [
      {
        externalEnrollmentId: "ENR-SWAYAM-001",
        externalCourseId: "SWAYAM-AYU-101",
        studentExternalId: "AARAV-AIIA-2026",
        studentEmail: "aarav.sharma@aiia.gov.in",
        enrollmentStatus: "completed",
        progressPercent: 100,
        enrolledAt: "2026-06-01T00:00:00Z",
        completedAt: "2026-07-28T00:00:00Z",
      },
      {
        externalEnrollmentId: "ENR-SWAYAM-002",
        externalCourseId: "SWAYAM-AYU-202",
        studentExternalId: "AARAV-AIIA-2026",
        studentEmail: "aarav.sharma@aiia.gov.in",
        enrollmentStatus: "in_progress",
        progressPercent: 75,
        enrolledAt: "2026-07-15T00:00:00Z",
      },
    ];

    if (courseId) {
      return allEnrollments.filter((e) => e.externalCourseId === courseId);
    }
    return allEnrollments;
  }
}
