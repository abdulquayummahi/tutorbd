"use client";

import { useEffect, useState } from "react";
import axios from "axios"; // Added for strict type checking
import apiClient from "@/lib/axios";

interface PendingVerification {
    id: number;
    tutorName: string;
    degree: string;
    institution: string;
    documentUrl: string;
    submittedAt: string;
}

export default function VerificationsPage() {
    const [verifications, setVerifications] = useState<PendingVerification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);

    useEffect(() => {
        const fetchVerifications = async () => {
            try {
                setIsLoading(true);
                // Axios Op 15: Fetch pending qualifications for review
                const response = await apiClient.get("/moderator/qualifications/pending");
                setVerifications(response.data);
            } catch (error) { // Removed `: any`
                // Strictly check if it's an AxiosError before accessing .response
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setVerifications([
                        { id: 301, tutorName: "Rakib Hasan", degree: "B.Sc CSE", institution: "BRAC University", documentUrl: "#", submittedAt: "2 hours ago" },
                        { id: 302, tutorName: "Nusrat Jahan", degree: "HSC", institution: "Viqarunnisa Noon College", documentUrl: "#", submittedAt: "1 day ago" },
                    ]);
                } else {
                    console.error("Failed to load verifications", error);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchVerifications();
    }, []);

    // Axios Op 16: Update Qualification Status
    const handleVerificationAction = async (id: number, status: 'approved' | 'rejected') => {
        setProcessingId(id);
        let isMock404 = false; // Flag to resolve scoping issue for the finally block

        try {
            await apiClient.patch(`/moderator/qualifications/${id}`, { status });
            setVerifications((prev) => prev.filter((item) => item.id !== id));
        } catch (error) { // Removed `: any`
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                isMock404 = true;
                // Mock success
                setTimeout(() => {
                    setVerifications((prev) => prev.filter((item) => item.id !== id));
                    setProcessingId(null);
                }, 600);
            } else {
                alert("Action failed. Please check console.");
                console.error("Verification error:", error);
            }
        } finally {
            // Because 'err' is block-scoped to the catch block, we use our boolean flag instead.
            // If it WAS a 404, the setTimeout above handles setting processingId to null.
            // If it WAS NOT a 404, we immediately reset it here.
            if (!isMock404) {
                setProcessingId(null);
            }
        }
    };

    if (isLoading) {
        return <div className="flex justify-center h-64 items-center"><div className="animate-spin h-8 w-8 border-b-2 border-fuchsia-600 rounded-full"></div></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Verify Qualifications</h2>
                <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {verifications.length} Pending
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {verifications.length === 0 ? (
                    <div className="col-span-1 lg:col-span-2 text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                        No pending verifications. Good job!
                    </div>
                ) : (
                    verifications.map((item) => (
                        <div key={item.id} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">{item.tutorName}</h3>
                                <p className="text-sm text-slate-500 mb-4">Submitted: {item.submittedAt}</p>

                                <div className="bg-slate-50 p-4 rounded-md border border-slate-100 mb-6">
                                    <div className="mb-2">
                                        <span className="block text-slate-400 text-xs font-bold uppercase tracking-wider">Degree/Qualification</span>
                                        <span className="text-slate-800 font-medium">{item.degree}</span>
                                    </div>
                                    <div className="mb-4">
                                        <span className="block text-slate-400 text-xs font-bold uppercase tracking-wider">Institution</span>
                                        <span className="text-slate-800 font-medium">{item.institution}</span>
                                    </div>
                                    <a href={item.documentUrl} target="_blank" rel="noreferrer" className="text-sm text-fuchsia-600 font-medium hover:underline">
                                        View Uploaded Document ↗
                                    </a>
                                </div>
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    onClick={() => handleVerificationAction(item.id, 'approved')}
                                    disabled={processingId === item.id}
                                    className="flex-1 bg-emerald-600 text-white font-medium py-2 rounded-md hover:bg-emerald-700 transition-colors disabled:bg-emerald-400"
                                >
                                    {processingId === item.id ? "Processing..." : "Approve"}
                                </button>
                                <button
                                    onClick={() => handleVerificationAction(item.id, 'rejected')}
                                    disabled={processingId === item.id}
                                    className="flex-1 bg-slate-200 text-slate-800 font-medium py-2 rounded-md hover:bg-slate-300 transition-colors disabled:bg-slate-100"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}