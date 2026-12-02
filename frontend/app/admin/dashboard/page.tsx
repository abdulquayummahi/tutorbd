"use client";

import { useApi } from "@/hooks/useApi";
import { Alert, Spinner, StatCard, taka } from "@/components/ui/Feedback";

export default function AdminDashboardPage() {
    const { data, error } = useApi<{ totalStudents: number; totalTutors: number; monthlyRevenue: number }>("/admin/dashboard");

    if (error) return <Alert error={error} />;
    if (!data) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Platform Overview</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <StatCard label="Total Students" value={data.totalStudents} color="text-slate-900" />
                <StatCard label="Total Tutors" value={data.totalTutors} color="text-slate-900" />
                <StatCard label="Monthly Commission" value={taka(data.monthlyRevenue)} color="text-emerald-600" />
            </div>
        </div>
    );
}
