"use client";

import * as React from "react";
import Link from "next/link";
import {
  RefreshCw,
  Clock,
  ArrowLeft,
  Database,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { triggerIntegrationSyncAction } from "@/lib/integrations/actions";

interface IntegrationConnectionDetailViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  connection: any;
}

export function IntegrationConnectionDetailView({ connection }: IntegrationConnectionDetailViewProps) {
  const [isSyncing, setIsSyncing] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const prov = connection.integration_providers || {};
  const syncRuns = connection.integration_sync_runs || [];
  const extRecords = connection.integration_external_records || [];

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setStatusMessage(null);

    const res = await triggerIntegrationSyncAction(connection.id);
    setIsSyncing(false);

    if (res.success && res.syncResult) {
      setStatusMessage({
        type: "success",
        text: `Sync completed! Processed: ${res.syncResult.processed}, Created: ${res.syncResult.created}, Updated: ${res.syncResult.updated}, Unchanged: ${res.syncResult.unchanged}.`,
      });
      window.location.reload();
    } else {
      setStatusMessage({ type: "error", text: res.error || "Sync failed." });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/dashboard/institution/integrations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline mb-1"
            >
              <ArrowLeft className="h-3 w-3" /> Back to Integrations Hub
            </Link>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {prov.name}
              </h1>
              <Badge className="bg-emerald-600 text-white text-xs font-bold">
                {connection.status.toUpperCase()}
              </Badge>
              {prov.is_demo && (
                <Badge className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px]">
                  DEMO INTEGRATION
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Provider Type: <span className="font-semibold uppercase">{prov.provider_type?.replace("_", " ")}</span> • Base URL: <code className="font-mono">{prov.base_url}</code>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5"
              onClick={handleSyncNow}
              disabled={isSyncing}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Running Sync..." : "Trigger Full Sync"}
            </Button>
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

      {/* Sync Run History & External Records */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sync Run Audit Trail */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-600" /> Synchronization Run Audit History ({syncRuns.length})
          </h3>

          {syncRuns.length === 0 ? (
            <p className="text-xs text-slate-500">No sync runs recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {syncRuns.map((run: {
                id: string;
                status: string;
                records_processed: number;
                records_created: number;
                records_updated: number;
                records_unchanged: number;
                started_at: string;
              }) => (
                <div
                  key={run.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 text-xs space-y-1.5"
                >
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>Run: {new Date(run.started_at).toLocaleString()}</span>
                    <Badge className="bg-emerald-600 text-white text-[10px] uppercase">
                      {run.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-[11px] text-slate-600">
                    <div>Processed: <strong>{run.records_processed}</strong></div>
                    <div>Created: <strong className="text-emerald-600">{run.records_created}</strong></div>
                    <div>Updated: <strong className="text-blue-600">{run.records_updated}</strong></div>
                    <div>Unchanged: <strong>{run.records_unchanged}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Synced External Records */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Database className="h-4 w-4 text-blue-600" /> Synced Entity Records ({extRecords.length})
          </h3>

          {extRecords.length === 0 ? (
            <p className="text-xs text-slate-500">No external entities synced yet. Trigger a sync to fetch data.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {extRecords.map((rec: {
                id: string;
                entity_type: string;
                external_record_id: string;
                payload_hash: string;
                sync_status: string;
              }) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-lg border border-slate-200 bg-white text-xs flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 block">
                      {rec.external_record_id}
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase">
                      Type: {rec.entity_type} • Hash: {rec.payload_hash.slice(0, 10)}...
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px] text-emerald-700">
                    {rec.sync_status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
