"use client";

import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { Alert, Empty, Spinner, formatDate } from "@/components/ui/Feedback";

interface Report {
    id: string;
    targetType: "tuition" | "tutor";
    targetName: string;
    reportedBy: string;
    reason: string;
    createdAt: string;
}

export default function ReportedPostsPage() {
    const { data: reports, error, reload } = useApi<Report[]>("/moderators/reports");
    const action = useAction();

    const resolve = (id: string, choice: "dismiss" | "suspend") =>
        action.run(id, async () => {
            await apiClient.patch(`/moderators/reports/${id}/resolve`, { action: choice });
            reload();
        });

    if (error) return <Alert error={error} />;
    if (!reports) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Open Reports ({reports.length})</h2>
            <Alert error={action.error} />
            {reports.length === 0 && <Empty>No open reports.</Empty>}
            {reports.map((r) => (
                <div key={r.id} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1">
                        <p className="text-sm text-slate-500 mb-2">
                            <span className="capitalize">{r.targetType}</span>, reported {formatDate(r.createdAt)} by {r.reportedBy}
                        </p>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{r.targetName}</h3>
                        <p className="bg-rose-50 border border-rose-100 p-3 rounded-md text-sm text-rose-900">
                            <span className="font-bold">Reason:</span> {r.reason}
                        </p>
                    </div>
                    <div className="flex flex-col space-y-2 min-w-[150px]">
                        <button onClick={() => resolve(r.id, "suspend")} disabled={action.busy !== null} className="bg-rose-600 text-white font-medium py-2 rounded-md hover:bg-rose-700 disabled:bg-rose-400 text-sm">
                            {r.targetType === "tuition" ? "Take Down Post" : "Suspend Tutor"}
                        </button>
                        <button onClick={() => resolve(r.id, "dismiss")} disabled={action.busy !== null} className="bg-slate-100 text-slate-700 font-medium py-2 rounded-md hover:bg-slate-200 text-sm">
                            Dismiss Report
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
