"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/axios";
import { useAction } from "@/hooks/useAction";
import { createTuitionSchema, type CreateTuitionFormValues } from "@/lib/validations";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Feedback";

const daysOptions = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: n, label: `${n} ${n === 1 ? "Day" : "Days"}` }));

export default function PostTuitionPage() {
    const router = useRouter();
    const { busy, error, run } = useAction();
    const { register, handleSubmit, formState: { errors } } = useForm<CreateTuitionFormValues>({
        resolver: zodResolver(createTuitionSchema),
    });

    const onSubmit = (data: CreateTuitionFormValues) =>
        run("post", async () => {
            await apiClient.post("/tuitions", data);
            router.push("/student/my-posts");
        });

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
            <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-2xl font-bold text-slate-900">Post a New Tuition</h2>
                <p className="text-slate-500 text-sm mt-1">Tutors can see it after a moderator approves it.</p>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <Alert error={error} />
                <Input label="Tuition Title" placeholder="e.g. Need an English Tutor for O-Levels" error={errors.title?.message} {...register("title")} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input label="Student Grade Level" placeholder="e.g. Class 8, HSC, O-Levels" error={errors.gradeLevel?.message} {...register("gradeLevel")} />
                    <Input label="Subjects to Teach" placeholder="e.g. Math, Physics" error={errors.subjects?.message} {...register("subjects")} />
                    <Input label="Salary (BDT/month)" type="number" placeholder="e.g. 5000" error={errors.salary?.message} {...register("salary", { valueAsNumber: true })} />
                    <Select label="Days Per Week" placeholder="Select days" defaultValue="" options={daysOptions} error={errors.daysPerWeek?.message} {...register("daysPerWeek", { valueAsNumber: true })} />
                </div>
                <Input label="Tuition Location" placeholder="e.g. Dhanmondi, Dhaka (or Online)" error={errors.location?.message} {...register("location")} />
                <button disabled={busy !== null} className="w-full bg-indigo-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                    {busy ? "Posting..." : "Post Tuition"}
                </button>
            </form>
        </div>
    );
}
