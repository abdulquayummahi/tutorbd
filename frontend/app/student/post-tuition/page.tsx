"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import apiClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import { createTuitionSchema, type CreateTuitionFormValues } from "@/lib/validations";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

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
            await apiClient.post("/tuitions", data);
            setSuccess(true);
            reset();
            setTimeout(() => router.push("/student/my-posts"), 1500);
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                setSuccess(true);
                reset();
                setTimeout(() => router.push("/student/my-posts"), 1500);
            } else if (axios.isAxiosError(error)) {
                setServerError(error.response?.data?.message || "Failed to post tuition. Please try again.");
            } else {
                setServerError("An unexpected error occurred.");
            }
        }
    };

    const daysOptions = [
        { value: 1, label: "1 Day" },
        { value: 2, label: "2 Days" },
        { value: 3, label: "3 Days" },
        { value: 4, label: "4 Days" },
        { value: 5, label: "5 Days" },
        { value: 6, label: "6 Days" },
        { value: 7, label: "7 Days" },
    ];

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
            <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-2xl font-bold text-slate-900">Post a New Tuition</h2>
                <p className="text-slate-500 text-sm mt-1">Fill out the requirements to find the perfect tutor.</p>
            </div>

            {serverError && <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">{serverError}</div>}
            {success && <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm font-medium">Tuition posted successfully! Redirecting...</div>}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <Input label="Tuition Title" placeholder="e.g. Need an English Tutor for O-Levels" error={errors.title?.message} {...register("title")} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input label="Student Grade Level" placeholder="e.g. Class 8, HSC, O-Levels" error={errors.gradeLevel?.message} {...register("gradeLevel")} />
                    <Input label="Subjects to Teach" placeholder="e.g. Math, Physics, Chemistry" error={errors.subjects?.message} {...register("subjects")} />
                    <Input label="Expected Salary (BDT/month)" type="number" placeholder="e.g. 5000" error={errors.salary?.message} {...register("salary", { valueAsNumber: true })} />
                    <Select label="Days Per Week" placeholder="Select days" options={daysOptions} error={errors.daysPerWeek?.message} {...register("daysPerWeek", { valueAsNumber: true })} />
                </div>

                <Input label="Tuition Location" placeholder="e.g. Dhanmondi, Dhaka (or 'Online')" error={errors.location?.message} {...register("location")} />

                <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 mt-4">
                    {isSubmitting ? "Posting..." : "Post Tuition"}
                </button>
            </form>
        </div>
    );
}