import type {
  StudentApplication,
  ApplicationStatus,
  ApplicationStatusSummary,
  ApplicationTimelineEvent,
} from "@/types/domain";

// Global server-side memory store for persistence across Next.js server actions & requests
const globalApplicationStore = new Map<string, StudentApplication>();
let isSeeded = false;

// Deterministic Demo Student & Opportunity UUIDs
const DEMO_STUDENT_1 = "11111111-0000-0000-0000-000000000001"; // Aarav Sharma
const DEMO_STUDENT_2 = "11111111-0000-0000-0000-000000000002"; // Ananya Verma

const DEMO_OPP_1 = "33333333-0000-0000-0000-000000000001"; // Clinical Research Intern (AIIA)
const DEMO_OPP_2 = "33333333-0000-0000-0000-000000000002"; // Yoga Therapy & Wellness Consultant (MDNIY)
const DEMO_OPP_3 = "33333333-0000-0000-0000-000000000003"; // Herbal Formulation R&D Specialist (Dabur)
const DEMO_OPP_4 = "33333333-0000-0000-0000-000000000004"; // Panchakarma Clinical Associate (Patanjali)

function seedDemoApplications() {
  if (isSeeded) return;
  isSeeded = true;

  // Student 1: 3 applications with different truthful stages
  const app1: StudentApplication = {
    id: "55555555-0000-0000-0000-000000000001",
    student_id: DEMO_STUDENT_1,
    opportunity_id: DEMO_OPP_1,
    status: "applied",
    source_route: "email",
    application_email_snapshot: "careers@aiia.gov.in",
    application_url_snapshot: null,
    student_notes: "Submitted formal application email with 100% verified AYUSH Skill Genome report.",
    applied_at: "2026-08-28T10:00:00.000Z",
    created_at: "2026-08-28T09:45:00.000Z",
    updated_at: "2026-08-28T10:00:00.000Z",
  };

  const app2: StudentApplication = {
    id: "55555555-0000-0000-0000-000000000002",
    student_id: DEMO_STUDENT_1,
    opportunity_id: DEMO_OPP_3,
    status: "shortlisted",
    source_route: "url",
    application_email_snapshot: null,
    application_url_snapshot: "https://dabur.com/careers/herbal-rd-specialist",
    student_notes: "Applied via Dabur career portal. HR screening email received for R&D round.",
    applied_at: "2026-08-25T14:30:00.000Z",
    created_at: "2026-08-25T14:00:00.000Z",
    updated_at: "2026-08-27T16:00:00.000Z",
  };

  const app3: StudentApplication = {
    id: "55555555-0000-0000-0000-000000000003",
    student_id: DEMO_STUDENT_1,
    opportunity_id: DEMO_OPP_2,
    status: "interview",
    source_route: "email",
    application_email_snapshot: "placements@yogamdniy.nic.in",
    application_url_snapshot: null,
    student_notes: "Technical interview scheduled on Shatkriya and therapeutic protocols.",
    applied_at: "2026-08-20T09:15:00.000Z",
    created_at: "2026-08-20T09:00:00.000Z",
    updated_at: "2026-08-24T11:30:00.000Z",
  };

  // Student 2: 1 saved, 1 initiated
  const app4: StudentApplication = {
    id: "55555555-0000-0000-0000-000000000004",
    student_id: DEMO_STUDENT_2,
    opportunity_id: DEMO_OPP_1,
    status: "saved",
    source_route: null,
    application_email_snapshot: null,
    application_url_snapshot: null,
    student_notes: "Saved to review requirements after completing Panchakarma assessment.",
    applied_at: null,
    created_at: "2026-08-29T11:00:00.000Z",
    updated_at: "2026-08-29T11:00:00.000Z",
  };

  const app5: StudentApplication = {
    id: "55555555-0000-0000-0000-000000000005",
    student_id: DEMO_STUDENT_2,
    opportunity_id: DEMO_OPP_4,
    status: "initiated",
    source_route: "email",
    application_email_snapshot: "recruitment@patanjaliayurved.org",
    application_url_snapshot: null,
    student_notes: "Opened email route. Awaiting submission confirmation.",
    applied_at: null,
    created_at: "2026-08-30T08:00:00.000Z",
    updated_at: "2026-08-30T08:00:00.000Z",
  };

  globalApplicationStore.set(app1.id, app1);
  globalApplicationStore.set(app2.id, app2);
  globalApplicationStore.set(app3.id, app3);
  globalApplicationStore.set(app4.id, app4);
  globalApplicationStore.set(app5.id, app5);
}

// Initial seed
seedDemoApplications();

/**
 * Get all applications for a student with privacy isolation
 */
export function getStoreApplicationsByStudent(
  studentId: string,
  filterStatus?: string
): StudentApplication[] {
  seedDemoApplications();
  const results: StudentApplication[] = [];

  for (const app of globalApplicationStore.values()) {
    if (app.student_id === studentId) {
      if (!filterStatus || filterStatus === "all" || app.status === filterStatus) {
        results.push({ ...app });
      }
    }
  }

  // Sort by updated_at descending
  return results.sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
}

/**
 * Get application by ID with student ownership check
 */
export function getStoreApplicationById(
  applicationId: string,
  studentId?: string
): StudentApplication | null {
  seedDemoApplications();
  const app = globalApplicationStore.get(applicationId);
  if (!app) return null;

  // Student isolation
  if (studentId && app.student_id !== studentId) {
    return null;
  }

  return { ...app };
}

/**
 * Get application by composite key (student_id + opportunity_id)
 */
export function getStoreApplicationByStudentAndOpportunity(
  studentId: string,
  opportunityId: string
): StudentApplication | null {
  seedDemoApplications();
  for (const app of globalApplicationStore.values()) {
    if (app.student_id === studentId && app.opportunity_id === opportunityId) {
      return { ...app };
    }
  }
  return null;
}

/**
 * Upsert application record in store
 */
export function setStoreApplication(app: StudentApplication): StudentApplication {
  seedDemoApplications();
  globalApplicationStore.set(app.id, { ...app });
  return { ...app };
}

/**
 * Delete application record from store
 */
export function deleteStoreApplication(applicationId: string, studentId?: string): boolean {
  seedDemoApplications();
  const existing = globalApplicationStore.get(applicationId);
  if (!existing) return false;
  if (studentId && existing.student_id !== studentId) return false;
  return globalApplicationStore.delete(applicationId);
}

/**
 * Compute breakdown counts for student dashboard
 */
export function calculateApplicationSummary(
  applications: StudentApplication[]
): ApplicationStatusSummary {
  const summary: ApplicationStatusSummary = {
    total: applications.length,
    saved: 0,
    initiated: 0,
    applied: 0,
    inProgress: 0,
    selected: 0,
    rejected: 0,
    withdrawn: 0,
  };

  for (const app of applications) {
    switch (app.status) {
      case "saved":
        summary.saved++;
        break;
      case "initiated":
        summary.initiated++;
        break;
      case "applied":
        summary.applied++;
        break;
      case "screening":
      case "shortlisted":
      case "interview":
        summary.inProgress++;
        break;
      case "selected":
      case "completed":
        summary.selected++;
        break;
      case "rejected":
        summary.rejected++;
        break;
      case "withdrawn":
        summary.withdrawn++;
        break;
    }
  }

  return summary;
}

/**
 * Generate truthful timeline events for an application
 */
export function generateApplicationTimeline(
  app: StudentApplication
): ApplicationTimelineEvent[] {
  const stages: { status: ApplicationStatus; title: string; desc: string }[] = [
    {
      status: "saved",
      title: "Opportunity Saved",
      desc: "Opportunity saved to student tracking dashboard.",
    },
    {
      status: "initiated",
      title: "Application Route Initiated",
      desc: "Direct Apply route opened (external email or career page launched).",
    },
    {
      status: "applied",
      title: "Marked as Applied",
      desc: "Student confirmed submission of application and verified evidence.",
    },
    {
      status: "screening",
      title: "Screening & Verification",
      desc: "Application under institutional/clinical qualification screening.",
    },
    {
      status: "shortlisted",
      title: "Candidate Shortlisted",
      desc: "Profile shortlisted for technical evaluation and department review.",
    },
    {
      status: "interview",
      title: "Interview Scheduled / Conducted",
      desc: "Clinical competency & behavioral interview stage.",
    },
    {
      status: "selected",
      title: "Placement Selected",
      desc: "Selected for fellowship / clinical internship.",
    },
  ];

  const statusOrder: ApplicationStatus[] = [
    "saved",
    "initiated",
    "applied",
    "screening",
    "shortlisted",
    "interview",
    "selected",
    "completed",
  ];

  const currentIndex = statusOrder.indexOf(app.status);

  if (app.status === "withdrawn") {
    return [
      {
        status: "saved",
        title: "Application Initiated / Saved",
        description: "Application was originally recorded.",
        timestamp: app.created_at,
        isCurrent: false,
        isCompleted: true,
      },
      {
        status: "withdrawn",
        title: "Application Withdrawn",
        description: "Student chose to withdraw tracking for this opportunity.",
        timestamp: app.updated_at,
        isCurrent: true,
        isCompleted: true,
      },
    ];
  }

  if (app.status === "rejected") {
    return [
      {
        status: "applied",
        title: "Application Submitted",
        description: "Application was submitted for consideration.",
        timestamp: app.applied_at || app.created_at,
        isCurrent: false,
        isCompleted: true,
      },
      {
        status: "rejected",
        title: "Not Selected / Application Closed",
        description: "Opportunity has concluded or candidate was not selected.",
        timestamp: app.updated_at,
        isCurrent: true,
        isCompleted: true,
      },
    ];
  }

  return stages.map((st, idx) => {
    const isCurrent = st.status === app.status;
    const isCompleted = currentIndex >= idx;
    let timestamp: string | null = null;

    if (st.status === "saved") {
      timestamp = app.created_at;
    } else if (st.status === "initiated" && currentIndex >= 1) {
      timestamp = app.created_at;
    } else if (st.status === "applied" && app.applied_at) {
      timestamp = app.applied_at;
    } else if (isCurrent) {
      timestamp = app.updated_at;
    }

    return {
      status: st.status,
      title: st.title,
      description: st.desc,
      timestamp,
      isCurrent,
      isCompleted,
    };
  });
}
