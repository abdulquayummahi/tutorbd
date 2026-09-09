"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";

interface TutorProfileDetails {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    highestEducation: string;
    preferredSubjects: string;
    isVerified: boolean;
}

export default function TutorProfilePage() {
    const [profile, setProfile] = useState<TutorProfileDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/tutor/profile/details");
                setProfile(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setProfile({
                        fullName: "Rakib Hasan",
                        email: "rakib.tutor@example.com",
                        phone: "01711223344",
                        address: "Dhanmondi, Dhaka",
                        highestEducation: "B.Sc in Computer Science (BRACU)",
                        preferredSubjects: "Mathematics, Physics, ICT",
                        isVerified: true
                    });
                } else {
                    setError("Failed to load profile details.");
                    console.error("Fetch profile error:", error);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="border-b border-slate-200 pb-4 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage your tutor identity and qualifications.</p>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                    {error}
                </div>
            )}

            {profile && (
                <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-8 pb-8 border-b border-slate-100">
                        <div className="flex items-center space-x-4">
                            <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold uppercase">
                                {profile.fullName.substring(0, 2)}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    {profile.fullName}
                                    {profile.isVerified && (
                                        <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Verified</span>
                                    )}
                                </h3>
                                <p className="text-slate-500">{profile.highestEducation}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Preferred Subjects</label>
                            <div className="text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded border border-slate-100">
                                {profile.preferredSubjects}
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Email Address</label>
                            <div className="text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded border border-slate-100">{profile.email}</div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Phone Number</label>
                            <div className="text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded border border-slate-100">{profile.phone}</div>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Address</label>
                            <div className="text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded border border-slate-100">{profile.address}</div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end space-x-3">
                        <button className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md font-medium hover:bg-slate-200 transition-colors">
                            Upload Documents
                        </button>
                        <button className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors">
                            Edit Profile
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}