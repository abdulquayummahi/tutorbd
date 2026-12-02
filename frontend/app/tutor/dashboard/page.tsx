"use client";

import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import { Alert, Badge, Spinner, StatCard, formatDate, taka } from "@/components/ui/Feedback";

interface Stats {
    activeTuitions: number;
    pendingApplications: number;
    monthlyEarnings: number;
}

interface Application {
    id: string;
    title: string;
    status: string;
    createdAt: string;
}

export default function TutorDashboardPage() {
    const profile = useApi<{ fullName: string; highestEducation: string; phone: string; verificationStatus: string }>("/tutors/profile");
    const stats = useApi<Stats>("/tutors/dashboard/stats");
    const apps = useApi<Application[]>("/tutors/applications");
    const error = profile.error ?? stats.error ?? apps.error;

    if (error) return <Alert error={error} />;
    if (!profile.data || !stats.data || !apps.data) return <Spinner />;
    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        {profile.data.fullName} <Badge status={profile.data.verificationStatus} />
                    </h2>
                    <p className="text-slate-500 mt-1">{profile.data.highestEducation} · {profile.data.phone}</p>
                </div>
                <Link href="/tutor/profile" className="px-4 py-2 bg-slate-100 text-slate-700 font-medium rounded-md hover:bg-slate-200">Edit Profile</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard label="Active Tuitions" value={stats.data.activeTuitions} color="text-blue-600" />
                <StatCard label="Pending Applications" value={stats.data.pendingApplications} color="text-amber-500" />
                <StatCard label="Monthly Earnings" value={taka(stats.data.monthlyEarnings)} color="text-green-600" />
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-2">My Applications</h3>
                {apps.data.length === 0 && <p className="text-sm text-slate-500">You have not applied to any tuition yet.</p>}
                {apps.data.map((a) => (
                    <div key={a.id} className="flex justify-between items-center gap-4 border-t border-slate-100 py-3 text-sm">
                        <span>{a.title} <span className="text-slate-500">({formatDate(a.createdAt)})</span></span>
                        <Badge status={a.status} />
                    </div>
                ))}
            </div>
        </div>
    );
}
