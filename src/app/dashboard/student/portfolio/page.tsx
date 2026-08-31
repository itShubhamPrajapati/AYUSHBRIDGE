import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireRole } from "@/lib/auth/authorization";
import { getStudentDigitalPortfolioAction } from "@/lib/portfolio/actions";
import { StudentPortfolioView } from "./portfolio-view";

export default async function StudentPortfolioPage() {
  await requireRole("student");
  const res = await getStudentDigitalPortfolioAction();

  if (!res.success || !res.portfolio) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">
            Database Error: Failed to Load Digital Portfolio
          </AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {res.error || "An unexpected error occurred while querying the student portfolio aggregation layer."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <StudentPortfolioView initialPortfolio={res.portfolio} />;
}
