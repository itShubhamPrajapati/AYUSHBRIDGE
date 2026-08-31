"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  React.useEffect(() => {
    // Log the error to standard error console for observability
    console.error("[Application Route Error Caught]:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-6">
        <AlertTriangle className="h-8 w-8" aria-hidden="true" />
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Something unexpected occurred
      </h1>

      <p className="mt-4 max-w-md text-sm text-slate-600">
        An application error was encountered while rendering this view. The system has recorded the event for diagnosis.
      </p>

      {error.digest && (
        <p className="mt-2 text-xs font-mono text-slate-400">
          Error Digest: {error.digest}
        </p>
      )}

      <div className="mt-8 flex items-center justify-center gap-4">
        <Button onClick={() => reset()} className="gap-2">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Attempt Recovery
        </Button>
      </div>
    </div>
  );
}
