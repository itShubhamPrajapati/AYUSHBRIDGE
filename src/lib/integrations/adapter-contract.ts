/**
 * Phase P: External Integration Framework - Adapter Contracts & Entity DTOs
 * SIH 26044 Requirement B: Integration with learning platforms, certification providers, and institutional databases.
 */

export type IntegrationProviderType =
  | "learning_platform"
  | "certification_provider"
  | "institutional_database";

export interface ProviderHealthCheckResult {
  healthy: boolean;
  latencyMs: number;
  message?: string;
  version?: string;
}

// 1. Learning Platform DTOs
export interface ExternalCourseDTO {
  externalId: string;
  title: string;
  providerName: string;
  description: string;
  skillsTaught: string[];
  durationWeeks: number;
  courseUrl?: string;
  isCertified: boolean;
}

export interface ExternalEnrollmentDTO {
  externalEnrollmentId: string;
  externalCourseId: string;
  studentExternalId: string;
  studentEmail: string;
  enrollmentStatus: "enrolled" | "in_progress" | "completed" | "dropped";
  progressPercent: number;
  enrolledAt: string;
  completedAt?: string;
}

// 2. Certification Provider DTOs
export interface ExternalCertificateDTO {
  externalCertificateId: string;
  studentExternalId: string;
  studentEmail: string;
  certificateTitle: string;
  issuerName: string;
  issueDate: string;
  expiryDate?: string;
  verificationCode: string;
  skillsCertified: string[];
  verificationUrl?: string;
  status: "active" | "revoked" | "expired";
}

// 3. Institutional Database DTOs
export interface ExternalStudentProfileDTO {
  externalStudentId: string;
  fullName: string;
  email: string;
  degree: string;
  program: string;
  cgpa: number;
  graduationYear: number;
  department: string;
  verificationStatus: "verified" | "pending";
}

// Adapter Contracts
export interface LMSAdapter {
  readonly providerName: string;
  readonly isDemo: boolean;
  connect(credentials?: Record<string, string>): Promise<{ connected: boolean; message?: string }>;
  healthCheck(): Promise<ProviderHealthCheckResult>;
  fetchCourses(): Promise<ExternalCourseDTO[]>;
  fetchEnrollments(courseId?: string): Promise<ExternalEnrollmentDTO[]>;
}

export interface CertificationAdapter {
  readonly providerName: string;
  readonly isDemo: boolean;
  connect(credentials?: Record<string, string>): Promise<{ connected: boolean; message?: string }>;
  healthCheck(): Promise<ProviderHealthCheckResult>;
  fetchCertificates(): Promise<ExternalCertificateDTO[]>;
  verifyCertificate(verificationCode: string): Promise<{ valid: boolean; details?: ExternalCertificateDTO }>;
}

export interface InstitutionDatabaseAdapter {
  readonly providerName: string;
  readonly isDemo: boolean;
  connect(credentials?: Record<string, string>): Promise<{ connected: boolean; message?: string }>;
  healthCheck(): Promise<ProviderHealthCheckResult>;
  fetchStudents(): Promise<ExternalStudentProfileDTO[]>;
}
