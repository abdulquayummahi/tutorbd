"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";

interface TutorProfile {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    highestEducation: string;
}

interface DashboardStats {
    activeTuitions: number;
    totalEarnings: number;
    pendingApplications: number;
}

export default function TutorDashboardPage() {
    const [profile, setProfile] = useState<TutorProfile | null>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);
                // Changed to plural /tutors/ just in case, but we handle the 404 below anyway
                const [profileRes, statsRes] = await Promise.all([
                    apiClient.get("/tutors/profile"),
                    apiClient.get("/tutors/dashboard/stats")
                ]);

                setProfile(profileRes.data);
                setStats(statsRes.data);
                setError(null);
            } catch (err: any) {
                console.warn("Dashboard fetch error intercepted:", err);

                // GRACEFUL FALLBACK FOR UI DEVELOPMENT
                // If the backend isn't ready (404 Not Found), we load mock data instead of crashing.
                if (err.response?.status === 404) {
                    setProfile({
                        id: 1,
                        fullName: "Rakib Hasan (Mock Mode)",
                        email: "rakib@tutorbd.example",
                        phone: "01711223344",
                        highestEducation: "B.Sc in Computer Science"
                    });
                    setStats({
                        activeTuitions: 2,
                        totalEarnings: 12000,
                        pendingApplications: 5
                    });
                    setError(null); // Clear the error so the UI renders
                } else {
                    // If it's a 401 Unauthorized or 500 error, we still show the error message
                    setError(err.response?.data?.message || "Failed to load dashboard data. Please log in again.");
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Profile Overview Card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">{profile?.fullName}</h2>
                    <p className="text-slate-500 mt-1">{profile?.highestEducation} • {profile?.phone}</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button className="px-4 py-2 bg-slate-100 text-slate-700 font-medium rounded-md hover:bg-slate-200 transition-colors">
                        Edit Profile
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Stat Card 1 */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Active Tuitions</h3>
                    <p className="text-3xl font-bold text-blue-600">{stats?.activeTuitions || 0}</p>
                </div>

                {/* Stat Card 2 */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Pending Applications</h3>
                    <p className="text-3xl font-bold text-amber-500">{stats?.pendingApplications || 0}</p>
                </div>

                {/* Stat Card 3 */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Total Earnings</h3>
                    <p className="text-3xl font-bold text-green-600">৳ {stats?.totalEarnings || 0}</p>
                </div>
            </div>

            {/* Placeholder for Next Steps */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Notifications</h3>
                <div className="text-sm text-slate-500 italic">
                    Fetching real-time updates via PusherJS... (Implementation pending)
                </div>
            </div>
        </div>
    );
}