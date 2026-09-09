"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";

interface StudentProfileDetails {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    gradeLevel: string;
}

export default function StudentProfilePage() {
    const [profile, setProfile] = useState<StudentProfileDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/student/profile/details");
                setProfile(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setProfile({
                        firstName: "John",
                        lastName: "Doe",
                        email: "john.doe@example.com",
                        phone: "01711223344",
                        address: "Dhanmondi, Dhaka",
                        gradeLevel: "University"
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
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
                <p className="text-sm text-slate-500 mt-1">Manage your personal information.</p>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                    {error}
                </div>
            )}

            {profile && (
                <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center space-x-4 mb-8 pb-8 border-b border-slate-100">
                        <div className="h-16 w-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-2xl font-bold">
                            {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">{profile.firstName} {profile.lastName}</h3>
                            <p className="text-slate-500">{profile.gradeLevel} Student</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">First Name</label>
                            <div className="text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded border border-slate-100">{profile.firstName}</div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Last Name</label>
                            <div className="text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded border border-slate-100">{profile.lastName}</div>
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

                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                        <button className="bg-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:bg-indigo-700 transition-colors">
                            Edit Profile
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}