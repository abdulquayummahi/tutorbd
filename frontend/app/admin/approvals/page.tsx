"use client";

import { useEffect, useState } from "react";
import axios from "axios"; // Imported to handle strict AxiosError type checking
import apiClient from "@/lib/axios";

interface PendingTuition {
    id: number;
    title: string;
    studentName: string;
    subjects: string;
    salary: number;
    submittedAt: string;
}

export default function ApprovalsPage() {
    const [pending, setPending] = useState<PendingTuition[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);

    useEffect(() => {
        const fetchPending = async () => {
            try {
                setIsLoading(true);
                // Axios Op 12: Fetch tuitions waiting for admin approval
                const response = await apiClient.get("/admin/tuitions/pending");
                setPending(response.data);
            } catch (error) { // Removed the explicit ': any'
                // Safely check if the error is an Axios error before checking the status code
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setPending([
                        { id: 201, title: "Class 9 Math Tutor Needed", studentName: "Rakib", subjects: "Math", salary: 4000, submittedAt: "10 mins ago" },
                        { id: 202, title: "HSC Biology", studentName: "Sadia", subjects: "Biology", salary: 6000, submittedAt: "1 hour ago" },
                    ]);
                } else {
                    console.error("Failed to load pending tuitions", error);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchPending();
    }, []);

    // Axios Op 13: Approve Tuition
    const handleApprove = async (id: number) => {
        setProcessingId(id);
        let isMock404 = false; // Flag to resolve scoping issue for the finally block

        try {
            // Assuming a RESTful PATCH request to update the status in the DB
            await apiClient.patch(`/admin/tuitions/${id}/approve`);

            // Remove from list on success
            setPending((prev) => prev.filter((item) => item.id !== id));
        } catch (error) { // Removed the explicit ': any'
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                isMock404 = true;
                // Mock success for development
                setTimeout(() => {
                    setPending((prev) => prev.filter((item) => item.id !== id));
                    setProcessingId(null);
                }, 600);
            } else {
                alert("Failed to approve. Please check console.");
                console.error("Approval error:", error);
            }
        } finally {
            // Use the boolean flag instead of the block-scoped 'err' variable
            if (!isMock404) {
                setProcessingId(null);
            }
        }
    };

    if (isLoading) {
        return <div className="flex justify-center h-64 items-center"><div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Pending Approvals</h2>
                <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {pending.length} Actions Required
                </span>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {pending.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">All caught up! No pending approvals.</div>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-medium">Post Title</th>
                            <th className="px-6 py-4 font-medium">Student</th>
                            <th className="px-6 py-4 font-medium">Salary</th>
                            <th className="px-6 py-4 font-medium">Action</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                        {pending.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50 text-slate-900">
                                <td className="px-6 py-4 font-medium">{item.title}</td>
                                <td className="px-6 py-4 text-slate-600">{item.studentName}</td>
                                <td className="px-6 py-4 font-medium text-emerald-600">৳ {item.salary}</td>
                                <td className="px-6 py-4">
                                    <button
                                        onClick={() => handleApprove(item.id)}
                                        disabled={processingId === item.id}
                                        className="bg-rose-600 text-white px-4 py-2 rounded font-medium hover:bg-rose-700 disabled:bg-rose-400 transition-colors"
                                    >
                                        {processingId === item.id ? "Approving..." : "Approve Post"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}