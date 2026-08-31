import type {
  CertificationAdapter,
  ExternalCertificateDTO,
  ProviderHealthCheckResult,
} from "../adapter-contract";

/**
 * Demo Certification Provider Adapter: Simulates AYUSH Sector Skill Council
 * Clearly labeled: "DEMO INTEGRATION — SIMULATED PROVIDER"
 */
export class DemoCertificationProviderAdapter implements CertificationAdapter {
  public readonly providerName = "AYUSH Sector Skill Council (Demo)";
  public readonly isDemo = true;

  public async connect(): Promise<{ connected: boolean; message?: string }> {
    return {
      connected: true,
      message: "Connected to AYUSH Sector Skill Council registry gateway.",
    };
  }

  public async healthCheck(): Promise<ProviderHealthCheckResult> {
    return {
      healthy: true,
      latencyMs: 38,
      version: "v3.1-assc",
      message: "ASSC Certificate Verification Engine active (Demo mode).",
    };
  }

  public async fetchCertificates(): Promise<ExternalCertificateDTO[]> {
    return [
      {
        externalCertificateId: "ASSC-CERT-2026-8891",
        studentExternalId: "AARAV-AIIA-2026",
        studentEmail: "aarav.sharma@aiia.gov.in",
        certificateTitle: "Certified Panchakarma Clinical Therapist & Researcher",
        issuerName: "Healthcare Sector Skill Council & Ministry of Ayush",
        issueDate: "2026-07-30T00:00:00Z",
        expiryDate: "2029-07-30T00:00:00Z",
        verificationCode: "ASSC-VERIFY-8891-PK",
        skillsCertified: ["Panchakarma Protocol Administration"],
        verificationUrl: "https://ayushskills.gov.in/verify/ASSC-VERIFY-8891-PK",
        status: "active",
      },
    ];
  }

  public async verifyCertificate(
    verificationCode: string
  ): Promise<{ valid: boolean; details?: ExternalCertificateDTO }> {
    const certs = await this.fetchCertificates();
    const match = certs.find((c) => c.verificationCode === verificationCode);
    if (match) {
      return { valid: true, details: match };
    }
    return { valid: false };
  }
}
