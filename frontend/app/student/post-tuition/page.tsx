"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios"; // Imported for strict error typing
import apiClient from "@/lib/axios";
import { useRouter } from "next/navigation";

// Fix: Removed the { invalid_type_error } object to resolve TS2353
const createTuitionSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    gradeLevel: z.string().min(1, "Please specify the education level"),
    subjects: z.string().min(3, "Please specify at least one subject"),
    salary: z.number().min(500, "Salary must be at least 500 BDT"),
    location: z.string().min(5, "Please provide a valid location"),
    daysPerWeek: z.number().min(1, "Must be at least 1 day").max(7, "Must be at most 7 days"),
});

type CreateTuitionFormValues = z.infer<typeof createTuitionSchema>;

export default function PostTuitionPage() {
    const router = useRouter();
    const [serverError, setServerError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<CreateTuitionFormValues>({
        resolver: zodResolver(createTuitionSchema),
    });

    const onSubmit = async (data: CreateTuitionFormValues) => {
        setServerError(null);
        setSuccess(false);
        try {
            // Axios Op 10: Post new tuition
            await apiClient.post("/tuitions", data);
            setSuccess(true);
            reset();

            setTimeout(() => {
                router.push("/student/my-posts");
            }, 1500);

        } catch (error) { // Fix: Removed explicit ': any'
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                // Mock success for UI dev
                setSuccess(true);
                reset();
                setTimeout(() => {
                    router.push("/student/my-posts");
                }, 1500);
            } else if (axios.isAxiosError(error)) {
                setServerError(error.response?.data?.message || "Failed to post tuition. Please try again.");
            } else {
                setServerError("An unexpected error occurred.");
            }
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
            <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-2xl font-bold text-slate-900">Post a New Tuition</h2>
                <p className="text-slate-500 text-sm mt-1">Fill out the requirements to find the perfect tutor.</p>
            </div>

            {serverError && <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">{serverError}</div>}
            {success && <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm font-medium">Tuition posted successfully! Redirecting...</div>}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tuition Title</label>
                    <input
                        type="text"
                        placeholder="e.g. Need an English Tutor for O-Levels"
                        {...register("title")}
                        className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.title ? "border-red-500" : "border-slate-300 focus:ring-indigo-200"}`}
                    />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Student Grade Level</label>
                        <input
                            type="text"
                            placeholder="e.g. Class 8, HSC, O-Levels"
                            {...register("gradeLevel")}
                            className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.gradeLevel ? "border-red-500" : "border-slate-300 focus:ring-indigo-200"}`}
                        />
                        {errors.gradeLevel && <p className="text-red-500 text-xs mt-1">{errors.gradeLevel.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subjects to Teach</label>
                        <input
                            type="text"
                            placeholder="e.g. Math, Physics, Chemistry"
                            {...register("subjects")}
                            className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.subjects ? "border-red-500" : "border-slate-300 focus:ring-indigo-200"}`}
                        />
                        {errors.subjects && <p className="text-red-500 text-xs mt-1">{errors.subjects.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Expected Salary (BDT/month)</label>
                        <input
                            type="number"
                            placeholder="e.g. 5000"
                            // Fix: Tell RHF to convert the HTML string to a number for Zod
                            {...register("salary", { valueAsNumber: true })}
                            className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.salary ? "border-red-500" : "border-slate-300 focus:ring-indigo-200"}`}
                        />
                        {errors.salary && <p className="text-red-500 text-xs mt-1">{errors.salary.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Days Per Week</label>
                        <select
                            // Fix: Tell RHF to convert the HTML string to a number for Zod
                            {...register("daysPerWeek", { valueAsNumber: true })}
                            className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.daysPerWeek ? "border-red-500" : "border-slate-300 focus:ring-indigo-200"}`}
                        >
                            <option value="" className="text-slate-500">Select days</option>
                            {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                                <option key={num} value={num} className="text-slate-900">{num} Days</option>
                            ))}
                        </select>
                        {errors.daysPerWeek && <p className="text-red-500 text-xs mt-1">{errors.daysPerWeek.message}</p>}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tuition Location</label>
                    <input
                        type="text"
                        placeholder="e.g. Dhanmondi, Dhaka (or 'Online')"
                        {...register("location")}
                        className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.location ? "border-red-500" : "border-slate-300 focus:ring-indigo-200"}`}
                    />
                    {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-indigo-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 mt-4"
                >
                    {isSubmitting ? "Posting..." : "Post Tuition"}
                </button>
            </form>
        </div>
    );
}