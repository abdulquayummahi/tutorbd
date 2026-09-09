"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";
import Link from "next/link";

interface MyTuition {
    id: number;
    title: string;
    studentName: string;
    gradeLevel: string;
    salary: number;
    status: "Active" | "Completed" | "Pending";
    startedAt: string;
}

export default function MyTuitionsPage() {
    const [tuitions, setTuitions] = useState<MyTuition[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMyTuitions = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/tutor/my-tuitions");
                setTuitions(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback for UI development
                    setTuitions([
                        {
                            id: 1,
                            title: "Class 9 Math & General Science",
                            studentName: "Sadia Rahman",
                            gradeLevel: "Class 9",
                            salary: 5000,
                            status: "Active",
                            startedAt: "Aug 15, 2026",
                        },
                        {
                            id: 2,
                            title: "HSC ICT Intensive Care",
                            studentName: "Tanvir Ahmed",
                            gradeLevel: "HSC",
                            salary: 7000,
                            status: "Active",
                            startedAt: "Aug 20, 2026",
                        },
                        {
                            id: 3,
                            title: "O-Level Physics Crash Course",
                            studentName: "Ayman Sadiq",
                            gradeLevel: "O-Levels",
                            salary: 10000,
                            status: "Completed",
                            startedAt: "Jan 10, 2026",
                        }
                    ]);
                } else {
                    setError("Failed to load your tuitions.");
                    console.error("Fetch tuitions error:", error);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchMyTuitions();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">My Tuitions</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage your active and completed teaching jobs.</p>
                </div>
                <Link
                    href="/tutor/applications"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors"
                >
                    Find More Jobs
                </Link>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                    {error}
                </div>
            )}

            {tuitions.length === 0 ? (
                <div className="bg-white p-10 rounded-xl border border-slate-200 text-center shadow-sm">
                    <p className="text-slate-500 mb-4">You are not assigned to any tuitions currently.</p>
                    <Link href="/tutor/applications" className="text-blue-600 font-medium hover:underline">
                        Browse the Job Board
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tuitions.map((tuition) => (
                        <div key={tuition.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-bold text-slate-900 leading-tight">{tuition.title}</h3>
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                                        tuition.status === 'Active' ? 'bg-green-100 text-green-700' :
                                            tuition.status === 'Completed' ? 'bg-slate-100 text-slate-600' :
                                                'bg-amber-100 text-amber-700'
                                    }`}>
                                        {tuition.status}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-500 mb-4">Started: {tuition.startedAt}</p>

                                <div className="space-y-2 text-sm mb-6">
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Student</span>
                                        <span className="font-medium text-slate-800">{tuition.studentName}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Level</span>
                                        <span className="font-medium text-slate-800">{tuition.gradeLevel}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Salary</span>
                                        <span className="font-medium text-slate-800">৳ {tuition.salary}/mo</span>
                                    </div>
                                </div>
                            </div>
                            <button className="w-full bg-slate-100 text-slate-700 font-medium py-2 rounded-md hover:bg-slate-200 transition-colors">
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}