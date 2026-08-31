"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { DemoLearningPlatformAdapter } from "./adapters/demo-lms-adapter";
import { DemoCertificationProviderAdapter } from "./adapters/demo-cert-adapter";
import { DemoInstitutionDatabaseAdapter } from "./adapters/demo-erp-adapter";
import { evaluateSyncRecordChange } from "./sync-engine";
import { revalidatePath } from "next/cache";

/**
 * Fetches available integration providers (LMS, Certification, SIS/ERP)
 */
export async function getIntegrationProvidersAction() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized", data: [] };
    }

    const supabase = await createClient();
    let { data: providers, error } = await supabase
      .from("integration_providers")
      .select("*")
      .order("name", { ascending: true });

    if (error || !providers || providers.length === 0) {
      // Seed starter default providers if not in DB
      const defaultProviders = [
        {
          name: "SWAYAM / NPTEL AYUSH Portal (Demo)",
          provider_type: "learning_platform",
          status: "active",
          base_url: "https://swayam.gov.in/ayush",
          description: "National repository for certified AYUSH online training courses and verified student completions.",
          is_demo: true,
        },
        {
          name: "AYUSH Sector Skill Council (ASSC) (Demo)",
          provider_type: "certification_provider",
          status: "active",
          base_url: "https://ayushskills.gov.in/registry",
          description: "Official statutory body for certified AYUSH clinical competency verification.",
          is_demo: true,
        },
        {
          name: "AIIA Student Information System (SIS/ERP) (Demo)",
          provider_type: "institutional_database",
          status: "active",
          base_url: "https://sis.aiia.gov.in/api/v1",
          description: "Institutional student records, academic degree verification, and CGPA audit.",
          is_demo: true,
        },
      ];

      await supabase.from("integration_providers").insert(defaultProviders);
      const refetched = await supabase.from("integration_providers").select("*");
      providers = refetched.data || [];
    }

    return { success: true, data: providers };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error", data: [] };
  }
}

/**
 * Fetches active integration connections for an institution or admin
 */
export async function getInstitutionConnectionsAction() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized", data: [] };
    }

    const supabase = await createClient();
    let query = supabase
      .from("integration_connections")
      .select(`
        id,
        provider_id,
        institution_id,
        status,
        external_account_reference,
        last_sync_at,
        last_successful_sync_at,
        created_at,
        integration_providers (
          id,
          name,
          provider_type,
          description,
          is_demo
        ),
        integration_sync_runs (
          id,
          status,
          records_processed,
          records_created,
          records_updated,
          records_unchanged,
          records_failed,
          started_at,
          completed_at,
          error_summary
        )
      `)
      .order("created_at", { ascending: false });

    if (profile.role !== "admin") {
      query = query.eq("owner_profile_id", profile.id);
    }

    const { data, error } = await query;
    if (error) {
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error", data: [] };
  }
}

/**
 * Connects an institution to an integration provider
 */
export async function connectIntegrationProviderAction(params: {
  providerId: string;
  institutionId?: string;
  externalAccountRef?: string;
}) {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "institution" && profile.role !== "admin")) {
      return { success: false, error: "Only authorized institution administrators can connect providers." };
    }

    const supabase = await createClient();

    // Check existing connection
    const { data: existing } = await supabase
      .from("integration_connections")
      .select("id")
      .eq("provider_id", params.providerId)
      .eq("owner_profile_id", profile.id)
      .maybeSingle();

    if (existing) {
      return { success: true, connectionId: existing.id, isExisting: true };
    }

    const { data: conn, error } = await supabase
      .from("integration_connections")
      .insert({
        provider_id: params.providerId,
        owner_profile_id: profile.id,
        institution_id: params.institutionId || profile.institution_id || null,
        status: "connected",
        external_account_reference: params.externalAccountRef || "INST-AYUSH-AUTO-CONNECT",
      })
      .select()
      .single();

    if (error || !conn) {
      return { success: false, error: error?.message || "Failed to create connection." };
    }

    revalidatePath("/dashboard/institution/integrations");
    return { success: true, connectionId: conn.id };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Triggers deterministic synchronization run for a connected provider
 */
export async function triggerIntegrationSyncAction(connectionId: string) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized." };
    }

    const supabase = await createClient();

    // 1. Fetch connection with provider
    const { data: conn, error: connErr } = await supabase
      .from("integration_connections")
      .select("id, owner_profile_id, provider_id, integration_providers(id, name, provider_type, is_demo)")
      .eq("id", connectionId)
      .single();

    if (connErr || !conn) {
      return { success: false, error: "Connection record not found." };
    }

    if (profile.role !== "admin" && conn.owner_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized to synchronize this connection." };
    }

    const prov = conn.integration_providers as unknown as {
      id: string;
      name: string;
      provider_type: "learning_platform" | "certification_provider" | "institutional_database";
      is_demo: boolean;
    };

    // 2. Create Running Sync Run
    const { data: syncRun, error: runErr } = await supabase
      .from("integration_sync_runs")
      .insert({
        connection_id: connectionId,
        status: "running",
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (runErr || !syncRun) {
      return { success: false, error: runErr?.message || "Failed to initialize sync run." };
    }

    let recordsCreated = 0;
    let recordsUpdated = 0;
    let recordsUnchanged = 0;
    const recordsFailed = 0;
    let totalProcessed = 0;

    // 3. Execute adapter based on provider type
    if (prov.provider_type === "learning_platform") {
      const lms = new DemoLearningPlatformAdapter();
      const courses = await lms.fetchCourses();
      totalProcessed = courses.length;

      for (const course of courses) {
        // Fetch existing external record
        const { data: existingExt } = await supabase
          .from("integration_external_records")
          .select("id, payload_hash")
          .eq("connection_id", connectionId)
          .eq("entity_type", "course")
          .eq("external_record_id", course.externalId)
          .maybeSingle();

        const { decision, newHash } = evaluateSyncRecordChange({
          existingRecord: existingExt,
          newPayload: course,
        });

        if (decision === "CREATE") {
          await supabase.from("integration_external_records").insert({
            connection_id: connectionId,
            entity_type: "course",
            external_record_id: course.externalId,
            payload_hash: newHash,
            sync_status: "synced",
          });
          recordsCreated++;
        } else if (decision === "UPDATE") {
          await supabase
            .from("integration_external_records")
            .update({
              payload_hash: newHash,
              last_seen_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq("id", existingExt!.id);
          recordsUpdated++;
        } else {
          recordsUnchanged++;
        }
      }
    } else if (prov.provider_type === "certification_provider") {
      const certAdapter = new DemoCertificationProviderAdapter();
      const certs = await certAdapter.fetchCertificates();
      totalProcessed = certs.length;

      for (const cert of certs) {
        const { data: existingExt } = await supabase
          .from("integration_external_records")
          .select("id, payload_hash")
          .eq("connection_id", connectionId)
          .eq("entity_type", "certificate")
          .eq("external_record_id", cert.externalCertificateId)
          .maybeSingle();

        const { decision, newHash } = evaluateSyncRecordChange({
          existingRecord: existingExt,
          newPayload: cert,
        });

        if (decision === "CREATE") {
          await supabase.from("integration_external_records").insert({
            connection_id: connectionId,
            entity_type: "certificate",
            external_record_id: cert.externalCertificateId,
            payload_hash: newHash,
            sync_status: "synced",
          });
          recordsCreated++;
        } else if (decision === "UPDATE") {
          await supabase
            .from("integration_external_records")
            .update({
              payload_hash: newHash,
              last_seen_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq("id", existingExt!.id);
          recordsUpdated++;
        } else {
          recordsUnchanged++;
        }
      }
    } else if (prov.provider_type === "institutional_database") {
      const erp = new DemoInstitutionDatabaseAdapter();
      const students = await erp.fetchStudents();
      totalProcessed = students.length;

      for (const stu of students) {
        const { data: existingExt } = await supabase
          .from("integration_external_records")
          .select("id, payload_hash")
          .eq("connection_id", connectionId)
          .eq("entity_type", "student_profile")
          .eq("external_record_id", stu.externalStudentId)
          .maybeSingle();

        const { decision, newHash } = evaluateSyncRecordChange({
          existingRecord: existingExt,
          newPayload: stu,
        });

        if (decision === "CREATE") {
          await supabase.from("integration_external_records").insert({
            connection_id: connectionId,
            entity_type: "student_profile",
            external_record_id: stu.externalStudentId,
            payload_hash: newHash,
            sync_status: "synced",
          });
          recordsCreated++;
        } else if (decision === "UPDATE") {
          await supabase
            .from("integration_external_records")
            .update({
              payload_hash: newHash,
              last_seen_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq("id", existingExt!.id);
          recordsUpdated++;
        } else {
          recordsUnchanged++;
        }
      }
    }

    // 4. Conclude Sync Run
    const now = new Date().toISOString();
    await supabase
      .from("integration_sync_runs")
      .update({
        status: "success",
        records_processed: totalProcessed,
        records_created: recordsCreated,
        records_updated: recordsUpdated,
        records_unchanged: recordsUnchanged,
        records_failed: recordsFailed,
        completed_at: now,
      })
      .eq("id", syncRun.id);

    await supabase
      .from("integration_connections")
      .update({
        last_sync_at: now,
        last_successful_sync_at: now,
        status: "connected",
        updated_at: now,
      })
      .eq("id", connectionId);

    revalidatePath(`/dashboard/institution/integrations`);
    revalidatePath(`/dashboard/institution/integrations/${connectionId}`);

    return {
      success: true,
      syncResult: {
        processed: totalProcessed,
        created: recordsCreated,
        updated: recordsUpdated,
        unchanged: recordsUnchanged,
        failed: recordsFailed,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}
