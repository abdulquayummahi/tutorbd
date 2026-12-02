"use client";

import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import ReportButton from "@/components/ReportButton";
import { Alert, Empty, Spinner, formatDate, taka } from "@/components/ui/Feedback";

interface Tuition {
    id: string;
    title: string;
    gradeLevel: string;
    subjects: string;
    salary: number;
    location: string;
    daysPerWeek: number;
    createdAt: string;
}

export default function JobBoardPage() {
    const { data: tuitions, error, reload } = useApi<Tuition[]>("/tuitions/available");
    const action = useAction();

    const apply = (tuition: Tuition) =>
        action.run(
            tuition.id,
            async () => {
                await apiClient.post(`/tuitions/${tuition.id}/apply`);
                reload();
            },
            `Application sent for "${tuition.title}".`
        );

    if (error) return <Alert error={error} />;
    if (!tuitions) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Available Tuitions ({tuitions.length})</h2>
            <Alert error={action.error} success={action.success} />
            {tuitions.length === 0 && <Empty>No tuitions available right now. Check back later.</Empty>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {tuitions.map((t) => (
                    <div key={t.id} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col justify-between gap-4">
                        <div>
                            <div className="flex justify-between items-start gap-4">
                                <h3 className="text-lg font-bold text-slate-900">{t.title}</h3>
                                <span className="text-sm font-bold text-green-700 bg-green-50 px-2 py-1 rounded whitespace-nowrap">{taka(t.salary)}/mo</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-4">Posted {formatDate(t.createdAt)}</p>
                            <dl className="grid grid-cols-2 gap-3 text-sm">
                                <div><dt className="text-slate-500">Level</dt><dd className="font-medium">{t.gradeLevel}</dd></div>
                                <div><dt className="text-slate-500">Location</dt><dd className="font-medium">{t.location}</dd></div>
                                <div><dt className="text-slate-500">Subjects</dt><dd className="font-medium">{t.subjects}</dd></div>
                                <div><dt className="text-slate-500">Days</dt><dd className="font-medium">{t.daysPerWeek} per week</dd></div>
                            </dl>
                        </div>
                        <div className="space-y-3">
                            <button onClick={() => apply(t)} disabled={action.busy !== null} className="w-full bg-slate-900 text-white font-medium py-2.5 rounded-md hover:bg-slate-800 disabled:bg-slate-400">
                                {action.busy === t.id ? "Applying..." : "Apply Now"}
                            </button>
                            <ReportButton targetType="tuition" targetId={t.id} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
