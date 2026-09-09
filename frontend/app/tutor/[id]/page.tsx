"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";
import { useParams } from "next/navigation"; // Used to grab the [id] from the URL

interface PublicTutorProfile {
    id: number;
    fullName: string;
    highestEducation: string;
    preferredSubjects: string;
    isVerified: boolean;
}

export default function PublicTutorProfilePage() {
    // 1. Grab the dynamic ID from the URL (e.g., /tutors/123 -> id is "123")
    const params = useParams();
    const tutorId = params.id;

    const [tutor, setTutor] = useState<PublicTutorProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTutor = async () => {
            try {
                setIsLoading(true);
                // 2. Fetch the specific tutor using the dynamic ID
                const response = await apiClient.get(`/tutors/${tutorId}`);
                setTutor(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setTutor({
                        id: Number(tutorId),
                        fullName: "Rakib Hasan",
                        highestEducation: "B.Sc in Computer Science",
                        preferredSubjects: "Math, Physics",
                        isVerified: true
                    });
                }
            } finally {
                setIsLoading(false);
            }
        };

        if (tutorId) fetchTutor();
    }, [tutorId]);

    if (isLoading) {
        return <div className="flex justify-center h-64 items-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full"></div></div>;
    }

    if (!tutor) {
        return <div className="text-center py-20 text-slate-500">Tutor not found.</div>;
    }

    return (
        <div className="max-w-4xl mx-auto p-8 mt-10 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center space-x-6 border-b border-slate-100 pb-8 mb-8">
                <div className="h-24 w-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-4xl font-bold uppercase shadow-inner">
                    {tutor.fullName.substring(0, 2)}
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                        {tutor.fullName}
                        {tutor.isVerified && (
                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded uppercase">Verified Tutor</span>
                        )}
                    </h1>
                    <p className="text-lg text-slate-500 mt-1">{tutor.highestEducation}</p>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Expertise</h3>
                <p className="text-slate-800 text-lg font-medium bg-slate-50 p-4 rounded-md border border-slate-100">
                    {tutor.preferredSubjects}
                </p>
            </div>

            <div className="mt-10">
                <button className="bg-blue-600 text-white px-8 py-3 rounded-md font-medium hover:bg-blue-700 transition-colors shadow-sm">
                    Request to Hire
                </button>
            </div>
        </div>
    );
}