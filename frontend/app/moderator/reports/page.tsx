"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";

interface UserReport {
    id: number;
    targetType: "TuitionPost" | "TutorProfile" | "StudentProfile";
    targetName: string;
    reportedBy: string;
    reason: string;
    status: "Open" | "Resolved";
    submittedAt: string;
}

export default function ReportedPostsPage() {
    const [reports, setReports] = useState<UserReport[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/moderator/reports");

                // FIX: Defensive checking to guarantee an array is set
                const responseData = response.data;
                if (Array.isArray(responseData)) {
                    setReports(responseData);
                } else if (responseData && Array.isArray(responseData.data)) {
                    // Handles common backend pattern: { data: [...] }
                    setReports(responseData.data);
                } else {
                    console.warn("Backend returned non-array data:", responseData);
                    setReports([]); // Safe fallback to prevent .map crash
                }

            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    setReports([
                        {
                            id: 401,
                            targetType: "TuitionPost",
                            targetName: "Looking for Hacker Tutor",
                            reportedBy: "Sadia Rahman",
                            reason: "Inappropriate content / Violates community guidelines.",
                            status: "Open",
                            submittedAt: "10 mins ago",
                        },
                        {
                            id: 402,
                            targetType: "TutorProfile",
                            targetName: "Fake Profile 123",
                            reportedBy: "Rakib Hasan",
                            reason: "User is asking for advance payment outside the platform.",
                            status: "Open",
                            submittedAt: "2 hours ago",
                        }
                    ]);
                } else {
                    setError("Failed to load reports.");
                    console.error("Fetch reports error:", error);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchReports();
    }, []);

    const handleResolveAction = async (id: number, actionType: "dismiss" | "suspend") => {
        setProcessingId(id);
        let isMock404 = false;

        try {
            await apiClient.patch(`/moderator/reports/${id}/resolve`, { action: actionType });
            setReports((prev) => prev.filter((item) => item.id !== id));
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                isMock404 = true;
                setTimeout(() => {
                    setReports((prev) => prev.filter((item) => item.id !== id));
                    setProcessingId(null);
                }, 600);
            } else {
                alert("Action failed. Please check console.");
                console.error("Resolution error:", error);
            }
        } finally {
            if (!isMock404) {
                setProcessingId(null);
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center h-64 items-center">
                <div className="animate-spin h-8 w-8 border-b-2 border-fuchsia-600 rounded-full"></div>
            </div>
        );
    }

    // EXTRA SAFETY: Ensure reports is an array before rendering
    const safeReports = Array.isArray(reports) ? reports : [];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Reported Content</h2>
                    <p className="text-sm text-slate-500 mt-1">Review and take action on community reports.</p>
                </div>
                <span className="bg-rose-100 text-rose-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {safeReports.length} Open Reports
                </span>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {safeReports.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500 shadow-sm">
                        No active reports. The platform is safe!
                    </div>
                ) : (
                    safeReports.map((report) => (
                        <div key={report.id} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded uppercase">
                                        {report.targetType}
                                    </span>
                                    <span className="text-sm text-slate-500">Reported {report.submittedAt} by {report.reportedBy}</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-2">{report.targetName}</h3>
                                <div className="bg-rose-50 border border-rose-100 p-3 rounded-md text-sm text-rose-900">
                                    <span className="font-bold">Reason:</span> {report.reason}
                                </div>
                            </div>
                            <div className="flex flex-col space-y-2 min-w-[150px]">
                                <button
                                    onClick={() => handleResolveAction(report.id, "suspend")}
                                    disabled={processingId === report.id}
                                    className="w-full bg-rose-600 text-white font-medium py-2 rounded-md hover:bg-rose-700 transition-colors disabled:bg-rose-400 text-sm"
                                >
                                    {processingId === report.id ? "Processing..." : "Take Down / Ban"}
                                </button>
                                <button
                                    onClick={() => handleResolveAction(report.id, "dismiss")}
                                    disabled={processingId === report.id}
                                    className="w-full bg-slate-100 text-slate-700 font-medium py-2 rounded-md hover:bg-slate-200 transition-colors disabled:bg-slate-50 text-sm"
                                >
                                    Dismiss Report
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}