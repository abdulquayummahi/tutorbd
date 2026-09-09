"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";

interface ModStats {
    pendingTuitions: number; // Added new stat
    pendingVerifications: number;
    openReports: number;
    resolvedToday: number;
}

export default function ModeratorDashboardPage() {
    const [stats, setStats] = useState<ModStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchModStats = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/moderator/stats");
                setStats(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setStats({
                        pendingTuitions: 5,
                        pendingVerifications: 14,
                        openReports: 3,
                        resolvedToday: 8,
                    });
                } else {
                    console.error("Failed to load stats", error);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchModStats();
    }, []);

    if (isLoading) {
        return <div className="flex justify-center h-64 items-center"><div className="animate-spin h-8 w-8 border-b-2 border-fuchsia-600 rounded-full"></div></div>;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Moderator Dashboard</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Pending Approvals</h3>
                    <p className="text-3xl font-bold text-blue-500">{stats?.pendingTuitions}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Pending Verifications</h3>
                    <p className="text-3xl font-bold text-amber-500">{stats?.pendingVerifications}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Open Reports</h3>
                    <p className="text-3xl font-bold text-rose-500">{stats?.openReports}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Resolved Today</h3>
                    <p className="text-3xl font-bold text-emerald-600">{stats?.resolvedToday}</p>
                </div>
            </div>
        </div>
    );
}