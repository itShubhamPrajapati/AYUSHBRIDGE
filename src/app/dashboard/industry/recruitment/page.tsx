import { getIndustryRecruitmentAnalyticsAction } from "@/lib/recruitment/actions";
import { RecruitmentAnalyticsView } from "./recruitment-view";

export default async function IndustryRecruitmentAnalyticsPage() {
  const res = await getIndustryRecruitmentAnalyticsAction();

  const fallbackAnalytics = {
    totalOpportunities: 0,
    activeOpportunities: 0,
    totalApplications: 0,
    appliedCount: 0,
    screeningCount: 0,
    shortlistedCount: 0,
    interviewCount: 0,
    selectedCount: 0,
    rejectedCount: 0,
    completedCount: 0,
    shortlistRate: 0,
    interviewRate: 0,
    selectionRate: 0,
    completionRate: 0,
    opportunityBreakdown: [],
  };

  return <RecruitmentAnalyticsView analytics={res.analytics || fallbackAnalytics} />;
}
