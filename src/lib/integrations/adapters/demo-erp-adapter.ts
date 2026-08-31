import type {
  InstitutionDatabaseAdapter,
  ExternalStudentProfileDTO,
  ProviderHealthCheckResult,
} from "../adapter-contract";

/**
 * Demo Institution Database Adapter: Simulates AIIA Student Information System / ERP
 * Clearly labeled: "DEMO INTEGRATION — SIMULATED PROVIDER"
 */
export class DemoInstitutionDatabaseAdapter implements InstitutionDatabaseAdapter {
  public readonly providerName = "AIIA Student Information System (SIS/ERP) (Demo)";
  public readonly isDemo = true;

  public async connect(): Promise<{ connected: boolean; message?: string }> {
    return {
      connected: true,
      message: "Connected to AIIA Institutional Database demo gateway.",
    };
  }

  public async healthCheck(): Promise<ProviderHealthCheckResult> {
    return {
      healthy: true,
      latencyMs: 25,
      version: "v4.0-aiia-erp",
      message: "Institution ERP Database connector operational (Demo mode).",
    };
  }

  public async fetchStudents(): Promise<ExternalStudentProfileDTO[]> {
    return [
      {
        externalStudentId: "AARAV-AIIA-2026",
        fullName: "Aarav Sharma",
        email: "aarav.sharma@aiia.gov.in",
        degree: "BAMS (Bachelor of Ayurvedic Medicine & Surgery)",
        program: "Clinical Ayurveda & Panchakarma Specialization",
        cgpa: 3.85,
        graduationYear: 2026,
        department: "Department of Panchakarma & Clinical Research",
        verificationStatus: "verified",
      },
      {
        externalStudentId: "PRIYA-AIIA-2026",
        fullName: "Priya Patel",
        email: "priya.patel@aiia.gov.in",
        degree: "BAMS (Bachelor of Ayurvedic Medicine & Surgery)",
        program: "Ayurvedic Pharmacology & Drug Formulation",
        cgpa: 3.92,
        graduationYear: 2026,
        department: "Department of Dravyaguna & Clinical Pharmacology",
        verificationStatus: "verified",
      },
    ];
  }
}
