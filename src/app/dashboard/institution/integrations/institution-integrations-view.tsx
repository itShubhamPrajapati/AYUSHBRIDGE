"use client";

import * as React from "react";
import Link from "next/link";
import {
  Network,
  RefreshCw,
  CheckCircle2,
  Layers,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  connectIntegrationProviderAction,
  triggerIntegrationSyncAction,
} from "@/lib/integrations/actions";

interface InstitutionIntegrationsViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  providers: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  connections: any[];
}

export function InstitutionIntegrationsView({
  providers,
  connections,
}: InstitutionIntegrationsViewProps) {
  const [syncingId, setSyncingId] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleConnect = async (providerId: string) => {
    setStatusMessage(null);
    const res = await connectIntegrationProviderAction({ providerId });
    if (res.success) {
      setStatusMessage({ type: "success", text: "Connected to integration provider." });
      window.location.reload();
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to connect provider." });
    }
  };

  const handleTriggerSync = async (connectionId: string) => {
    setSyncingId(connectionId);
    setStatusMessage(null);

    const res = await triggerIntegrationSyncAction(connectionId);
    setSyncingId(null);

    if (res.success && res.syncResult) {
      setStatusMessage({
        type: "success",
        text: `Sync completed! Processed: ${res.syncResult.processed}, Created: ${res.syncResult.created}, Updated: ${res.syncResult.updated}, Unchanged: ${res.syncResult.unchanged}.`,
      });
      window.location.reload();
    } else {
      setStatusMessage({ type: "error", text: res.error || "Sync run failed." });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                External Integrations Hub
              </h1>
              <Badge className="bg-[#0E382B] text-white text-xs font-bold">
                Phase P Active
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              Deterministic provider adapters for Learning Platforms (LMS), Certification Providers, and Institutional SIS/ERP databases.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard/institution/analytics">
              <Button size="sm" variant="outline" className="text-xs">
                Institution Analytics
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xl text-xs font-medium ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Connected Integrations */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Network className="h-4 w-4 text-emerald-600" /> Active Provider Connections ({connections.length})
        </h2>

        {connections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center bg-white/50">
            <p className="text-xs text-slate-500">No active integrations connected yet. Select a provider below to connect.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {connections.map((conn) => {
              const prov = conn.integration_providers || {};
              const latestRun = conn.integration_sync_runs?.[0];
              const isSyncing = syncingId === conn.id;

              return (
                <div
                  key={conn.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold text-emerald-700">
                          {prov.provider_type?.replace("_", " ")}
                        </Badge>
                        <h3 className="text-sm font-bold text-slate-900 mt-1">
                          {prov.name}
                        </h3>
                      </div>
                      <Badge className="bg-emerald-600 text-white text-[10px]">
                        CONNECTED
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2">
                      {prov.description}
                    </p>

                    {latestRun && (
                      <div className="p-2.5 rounded-lg bg-slate-50 text-xs space-y-1 text-slate-600">
                        <div className="flex justify-between font-medium">
                          <span>Last Sync Status:</span>
                          <strong className="text-emerald-600 uppercase text-[11px]">{latestRun.status}</strong>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span>Processed: {latestRun.records_processed}</span>
                          <span>Unchanged: {latestRun.records_unchanged}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs gap-1.5"
                      onClick={() => handleTriggerSync(conn.id)}
                      disabled={isSyncing}
                    >
                      <RefreshCw className={`h-3 w-3 ${isSyncing ? "animate-spin" : ""}`} />
                      {isSyncing ? "Syncing..." : "Sync Now"}
                    </Button>
                    <Link href={`/dashboard/institution/integrations/${conn.id}`}>
                      <Button size="sm" className="bg-[#0E382B] text-white text-xs">
                        Audit Runs <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Available Provider Catalog */}
      <div className="space-y-4 pt-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-600" /> Available Integration Providers & Adapters
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {providers.map((prov) => {
            const isConnected = connections.some((c) => c.provider_id === prov.id);

            return (
              <div
                key={prov.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] uppercase font-bold text-blue-700">
                      {prov.provider_type?.replace("_", " ")}
                    </Badge>
                    {prov.is_demo && (
                      <Badge className="bg-amber-100 text-amber-900 border border-amber-300 text-[9px]">
                        DEMO INTEGRATION
                      </Badge>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    {prov.name}
                  </h3>

                  <p className="text-xs text-slate-500">
                    {prov.description}
                  </p>

                  <div className="text-[11px] font-mono text-slate-400 truncate">
                    Endpoint: {prov.base_url}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  {isConnected ? (
                    <Button size="sm" variant="outline" className="text-xs w-full" disabled>
                      <CheckCircle2 className="h-3 w-3 text-emerald-600 mr-1" /> Active Connection
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs w-full"
                      onClick={() => handleConnect(prov.id)}
                    >
                      Connect Provider
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
