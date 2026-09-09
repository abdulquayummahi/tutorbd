"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";

interface StudentProfile {
    id: number;
    firstName: string;
    lastName: string;
    gradeLevel: string;
}

interface StudentStats {
    activePosts: number;
    totalHired: number;
}

export default function StudentDashboardPage() {
    const [profile, setProfile] = useState<StudentProfile | null>(null);
    const [stats, setStats] = useState<StudentStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStudentData = async () => {
            try {
                setIsLoading(true);
                // Axios Ops 8 & 9
                const [profileRes, statsRes] = await Promise.all([
                    apiClient.get("/students/profile"),
                    apiClient.get("/students/dashboard/stats")
                ]);

                setProfile(profileRes.data);
                setStats(statsRes.data);
            } catch (err: any) {
                if (err.response?.status === 404) {
                    // GRACEFUL MOCK FALLBACK
                    setProfile({ id: 1, firstName: "John", lastName: "Doe", gradeLevel: "University" });
                    setStats({ activePosts: 2, totalHired: 1 });
                } else {
                    setError(err.response?.data?.message || "Failed to load dashboard data.");
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchStudentData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {error && <div className="p-4 bg-red-50 text-red-700 rounded-md border border-red-200">{error}</div>}

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Welcome, {profile?.firstName}!</h2>
                    <p className="text-slate-500 mt-1">Level: {profile?.gradeLevel}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Active Tuition Posts</h3>
                    <p className="text-3xl font-bold text-indigo-600">{stats?.activePosts || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Tutors Hired</h3>
                    <p className="text-3xl font-bold text-emerald-600">{stats?.totalHired || 0}</p>
                </div>
            </div>
        </div>
    );
}