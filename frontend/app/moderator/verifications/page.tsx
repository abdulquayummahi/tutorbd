"use client";

import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { Alert, Empty, Spinner } from "@/components/ui/Feedback";

interface PendingTutor {
    id: string;
    tutorName: string;
    highestEducation: string;
    preferredSubjects: string;
    email: string;
}

export default function VerificationsPage() {
    const { data: tutors, error, reload } = useApi<PendingTutor[]>("/moderators/qualifications/pending");
    const action = useAction();

    const answer = (id: string, status: "verified" | "rejected") =>
        action.run(id, async () => {
            await apiClient.patch(`/moderators/qualifications/${id}/status`, { status });
            reload();
        });

    if (error) return <Alert error={error} />;
    if (!tutors) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Verify Tutors ({tutors.length})</h2>
            <Alert error={action.error} />
            {tutors.length === 0 && <Empty>No tutors waiting. Good job!</Empty>}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {tutors.map((t) => (
                    <div key={t.id} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm space-y-4">
                        <h3 className="text-lg font-bold text-slate-900">{t.tutorName}</h3>
                        <dl className="bg-slate-50 p-4 rounded-md border border-slate-100 text-sm space-y-2">
                            <div><dt className="text-slate-500">Education</dt><dd className="font-medium">{t.highestEducation}</dd></div>
                            <div><dt className="text-slate-500">Subjects</dt><dd className="font-medium">{t.preferredSubjects}</dd></div>
                            <div><dt className="text-slate-500">Email</dt><dd className="font-medium">{t.email}</dd></div>
                        </dl>
                        <div className="flex space-x-3">
                            <button onClick={() => answer(t.id, "verified")} disabled={action.busy !== null} className="flex-1 bg-emerald-600 text-white font-medium py-2 rounded-md hover:bg-emerald-700 disabled:bg-emerald-400">
                                Verify
                            </button>
                            <button onClick={() => answer(t.id, "rejected")} disabled={action.busy !== null} className="flex-1 bg-slate-200 text-slate-800 font-medium py-2 rounded-md hover:bg-slate-300">
                                Reject
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
