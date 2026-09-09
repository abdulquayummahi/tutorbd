"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";

interface PendingTuition {
    id: number;
    title: string;
    studentName: string;
    subjects: string;
    salary: number;
    submittedAt: string;
}

export default function ModeratorApprovalsPage() {
    const [pending, setPending] = useState<PendingTuition[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);

    useEffect(() => {
        const fetchPending = async () => {
            try {
                setIsLoading(true);
                // Axios Op: Fetch tuitions waiting for moderator approval
                const response = await apiClient.get("/moderator/tuitions/pending");
                setPending(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setPending([
                        { id: 201, title: "Class 9 Math Tutor Needed", studentName: "Rakib", subjects: "Math", salary: 4000, submittedAt: "10 mins ago" },
                        { id: 202, title: "HSC Biology", studentName: "Sadia", subjects: "Biology", salary: 6000, submittedAt: "1 hour ago" },
                        { id: 203, title: "Spoken English Practice", studentName: "Fahim", subjects: "English", salary: 3000, submittedAt: "3 hours ago" },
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

    // Axios Op: Approve or Reject Tuition
    const handleAction = async (id: number, action: "approve" | "reject") => {
        setProcessingId(id);
        let isMock404 = false;

        try {
            await apiClient.patch(`/moderator/tuitions/${id}/${action}`);
            setPending((prev) => prev.filter((item) => item.id !== id));
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                isMock404 = true;
                // Mock success for development
                setTimeout(() => {
                    setPending((prev) => prev.filter((item) => item.id !== id));
                    setProcessingId(null);
                }, 600);
            } else {
                alert(`Failed to ${action} post. Please check console.`);
                console.error("Approval error:", error);
            }
        } finally {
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
                <h2 className="text-2xl font-bold text-slate-900">Pending Tuition Posts</h2>
                <span className="bg-fuchsia-100 text-fuchsia-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {pending.length} Posts to Review
                </span>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {pending.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">All caught up! No pending tuitions to approve.</div>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-medium">Post Title</th>
                            <th className="px-6 py-4 font-medium">Student</th>
                            <th className="px-6 py-4 font-medium">Subjects</th>
                            <th className="px-6 py-4 font-medium">Salary</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                        {pending.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50 text-slate-900">
                                <td className="px-6 py-4 font-medium">{item.title}</td>
                                <td className="px-6 py-4 text-slate-600">{item.studentName}</td>
                                <td className="px-6 py-4 text-slate-600">{item.subjects}</td>
                                <td className="px-6 py-4 font-medium text-emerald-600">৳ {item.salary}</td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button
                                        onClick={() => handleAction(item.id, "approve")}
                                        disabled={processingId === item.id}
                                        className="bg-emerald-600 text-white px-4 py-2 rounded font-medium hover:bg-emerald-700 disabled:bg-emerald-400 transition-colors"
                                    >
                                        {processingId === item.id ? "..." : "Approve"}
                                    </button>
                                    <button
                                        onClick={() => handleAction(item.id, "reject")}
                                        disabled={processingId === item.id}
                                        className="bg-slate-200 text-slate-800 px-4 py-2 rounded font-medium hover:bg-slate-300 disabled:bg-slate-100 transition-colors"
                                    >
                                        Reject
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