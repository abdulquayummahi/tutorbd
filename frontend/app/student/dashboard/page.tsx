"use client";

import { useApi } from "@/hooks/useApi";
import { Alert, Spinner, StatCard } from "@/components/ui/Feedback";

export default function StudentDashboardPage() {
    const profile = useApi<{ firstName: string; gradeLevel: string }>("/student/profile");
    const stats = useApi<{ activePosts: number; tutorsHired: number }>("/student/dashboard");
    const error = profile.error ?? stats.error;

    if (error) return <Alert error={error} />;
    if (!profile.data || !stats.data) return <Spinner />;
    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900">Welcome, {profile.data.firstName}!</h2>
                <p className="text-slate-500 mt-1">Level: {profile.data.gradeLevel}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard label="Active Tuition Posts" value={stats.data.activePosts} color="text-indigo-600" />
                <StatCard label="Tutors Hired" value={stats.data.tutorsHired} color="text-emerald-600" />
            </div>
        </div>
    );
}
