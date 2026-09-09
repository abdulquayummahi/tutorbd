"use client";

import { useEffect, useState } from "react";
import axios from "axios"; // Added for strict AxiosError type checking
import apiClient from "@/lib/axios";

interface Tuition {
    id: number;
    title: string;
    gradeLevel: string;
    subjects: string;
    salary: number;
    location: string;
    daysPerWeek: number;
    postedAt: string;
}

export default function JobBoardPage() {
    const [tuitions, setTuitions] = useState<Tuition[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [applyingTo, setApplyingTo] = useState<number | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Axios Operation 2/12: Fetch available tuitions
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/tuitions/available");
                setTuitions(response.data);
                setError(null);
            } catch (error) { // Removed explicit ': any'
                // Safely check for Axios 404 status
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // GRACEFUL MOCK FALLBACK FOR UI DEVELOPMENT
                    setTuitions([
                        {
                            id: 101,
                            title: "Need an English Tutor for O-Levels",
                            gradeLevel: "O-Levels",
                            subjects: "English Language",
                            salary: 8000,
                            location: "Dhanmondi, Dhaka",
                            daysPerWeek: 3,
                            postedAt: "2 days ago"
                        },
                        {
                            id: 102,
                            title: "Math & Science for Class 8",
                            gradeLevel: "Middle School (Class 8)",
                            subjects: "General Math, General Science",
                            salary: 5000,
                            location: "Gulshan, Dhaka",
                            daysPerWeek: 4,
                            postedAt: "5 hours ago"
                        },
                        {
                            id: 103,
                            title: "HSC ICT and Physics",
                            gradeLevel: "HSC",
                            subjects: "ICT, Physics",
                            salary: 12000,
                            location: "Mirpur, Dhaka",
                            daysPerWeek: 3,
                            postedAt: "Just now"
                        }
                    ]);
                } else {
                    setError("Failed to load job board. Please try again later.");
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchJobs();
    }, []);

    // Axios Operation 3/12: Apply for a tuition
    const handleApply = async (tuitionId: number) => {
        setApplyingTo(tuitionId);
        setSuccessMessage(null);
        setError(null);
        let isMock404 = false; // Flag to handle scoping for the finally block

        try {
            await apiClient.post("/tutor/applications", { tuitionId });

            setSuccessMessage(`Successfully applied to tuition #${tuitionId}!`);
            // Remove the applied job from the list so they can't double-apply
            setTuitions((prev) => prev.filter((t) => t.id !== tuitionId));
        } catch (error) { // Removed explicit ': any'
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                isMock404 = true;
                // Mock success for development if backend 404s
                setTimeout(() => {
                    setSuccessMessage(`(Mock Mode) Successfully applied to tuition #${tuitionId}!`);
                    setTuitions((prev) => prev.filter((t) => t.id !== tuitionId));
                    setApplyingTo(null);
                }, 800);
            } else if (axios.isAxiosError(error)) {
                setError(error.response?.data?.message || "Failed to submit application.");
            } else {
                setError("An unexpected error occurred.");
            }
        } finally {
            // Only clear applying state immediately if it wasn't the mock 404 timeout scenario
            if (!isMock404) {
                setApplyingTo(null);
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Available Tuitions</h2>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {tuitions.length} Jobs Found
                </span>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                    {error}
                </div>
            )}

            {successMessage && (
                <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-md transition-all">
                    {successMessage}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {tuitions.map((tuition) => (
                    <div key={tuition.id} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col justify-between">

                        {/* Card Header */}
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-lg font-bold text-slate-900 leading-tight">{tuition.title}</h3>
                                <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded">
                                    ৳ {tuition.salary}/mo
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 mb-4">{tuition.postedAt}</p>

                            {/* Job Details Grid */}
                            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm mb-6">
                                <div>
                                    <span className="block text-slate-400 text-xs font-medium uppercase tracking-wider">Level</span>
                                    <span className="text-slate-800 font-medium">{tuition.gradeLevel}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs font-medium uppercase tracking-wider">Location</span>
                                    <span className="text-slate-800 font-medium">{tuition.location}</span>
                                </div>
                                <div className="col-span-2">
                                    <span className="block text-slate-400 text-xs font-medium uppercase tracking-wider">Subjects</span>
                                    <span className="text-slate-800 font-medium">{tuition.subjects}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs font-medium uppercase tracking-wider">Days</span>
                                    <span className="text-slate-800 font-medium">{tuition.daysPerWeek} days/week</span>
                                </div>
                            </div>
                        </div>

                        {/* Apply Button */}
                        <button
                            onClick={() => handleApply(tuition.id)}
                            disabled={applyingTo === tuition.id}
                            className="w-full bg-slate-900 text-white font-medium py-2.5 rounded-md hover:bg-slate-800 transition-colors disabled:bg-slate-400"
                        >
                            {applyingTo === tuition.id ? "Applying..." : "Apply Now"}
                        </button>
                    </div>
                ))}

                {tuitions.length === 0 && (
                    <div className="col-span-1 lg:col-span-2 text-center py-12 bg-white rounded-xl border border-slate-200">
                        <h3 className="text-lg font-medium text-slate-700">No tuitions available right now.</h3>
                        <p className="text-slate-500 mt-1">Check back later for new opportunities!</p>
                    </div>
                )}
            </div>
        </div>
    );
}