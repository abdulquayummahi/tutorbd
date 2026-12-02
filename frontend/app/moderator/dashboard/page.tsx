"use client";

import { useApi } from "@/hooks/useApi";
import { Alert, Spinner, StatCard } from "@/components/ui/Feedback";

interface ModStats {
    pendingApprovals: number;
    pendingVerifications: number;
    openReports: number;
    resolvedToday: number;
}

export default function ModeratorDashboardPage() {
    const { data, error } = useApi<ModStats>("/moderators/stats");

    if (error) return <Alert error={error} />;
    if (!data) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Moderator Dashboard</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Pending Approvals" value={data.pendingApprovals} color="text-blue-500" />
                <StatCard label="Pending Verifications" value={data.pendingVerifications} color="text-amber-500" />
                <StatCard label="Open Reports" value={data.openReports} color="text-rose-500" />
                <StatCard label="Reports Closed Today" value={data.resolvedToday} color="text-emerald-600" />
            </div>
        </div>
    );
}
