"use client";

import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import { Alert, Empty, Spinner, taka } from "@/components/ui/Feedback";

interface MyTuition {
    id: string;
    title: string;
    gradeLevel: string;
    subjects: string;
    salary: number;
    location: string;
    daysPerWeek: number;
    studentName: string;
    studentPhone: string;
}

export default function MyTuitionsPage() {
    const { data: tuitions, error } = useApi<MyTuition[]>("/tutors/tuitions");

    if (error) return <Alert error={error} />;
    if (!tuitions) return <Spinner />;
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-900">My Tuitions</h2>
                <Link href="/tutor/applications" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700">Find More Jobs</Link>
            </div>
            {tuitions.length === 0 && <Empty>No student has hired you yet.</Empty>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tuitions.map((t) => {
                    const rows = [
                        ["Student", t.studentName],
                        ["Phone", t.studentPhone],
                        ["Level", t.gradeLevel],
                        ["Subjects", t.subjects],
                        ["Location", t.location],
                        ["Days", `${t.daysPerWeek} per week`],
                        ["Salary", `${taka(t.salary)}/month`],
                    ];
                    return (
                        <div key={t.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">{t.title}</h3>
                            <dl className="text-sm">
                                {rows.map(([label, value]) => (
                                    <div key={label} className="flex justify-between gap-4 border-b border-slate-100 py-2">
                                        <dt className="text-slate-500">{label}</dt>
                                        <dd className="font-medium text-right">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
