import Link from "next/link";
import { AlertCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 mb-6">
        <AlertCircle className="h-8 w-8" aria-hidden="true" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        404 — Page Not Found
      </h1>

      <p className="mt-4 max-w-md text-sm text-slate-600">
        The requested page could not be located. It may have been moved or does not exist.
      </p>

      <div className="mt-8 flex items-center justify-center gap-4">
        <Link href="/">
          <Button className="gap-2">
            <Home className="h-4 w-4" aria-hidden="true" />
            Return to Homepage
          </Button>
        </Link>
      </div>
    </div>
  );
}
