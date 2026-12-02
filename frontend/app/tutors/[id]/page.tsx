"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/hooks/useApi";
import ReportButton from "@/components/ReportButton";
import RoleGuard from "@/components/RoleGuard";
import { Alert, Spinner } from "@/components/ui/Feedback";

interface Tutor {
    id: string;
    fullName: string;
    highestEducation: string;
    preferredSubjects: string;
    isVerified: boolean;
}

function TutorCard({ id }: { id: string }) {
    const { data: tutor, error } = useApi<Tutor>(`/tutors/${id}`);

    if (error) return <Alert error={error} />;
    if (!tutor) return <Spinner />;
    return (
        <div className="p-8 bg-white rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div>
                <h1 className="text-3xl font-black text-slate-900 flex flex-wrap items-center gap-3">
                    {tutor.fullName}
                    {tutor.isVerified && <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded uppercase">Verified Tutor</span>}
                </h1>
                <p className="text-lg text-slate-500 mt-1">{tutor.highestEducation}</p>
            </div>
            <div>
                <h2 className="text-sm font-bold text-slate-500 mb-2">Subjects</h2>
                <p className="text-lg font-medium bg-slate-50 p-4 rounded-md border border-slate-100">{tutor.preferredSubjects}</p>
            </div>
            <ReportButton targetType="tutor" targetId={tutor.id} />
        </div>
    );
}

export default function PublicTutorProfilePage() {
    const { id } = useParams<{ id: string }>();
    return (
        <main className="max-w-4xl mx-auto p-6 space-y-4">
            <button onClick={() => window.history.back()} className="text-sm text-blue-600 hover:underline">← Back</button>
            <RoleGuard roles={["student"]}>
                <TutorCard id={id} />
            </RoleGuard>
        </main>
    );
}
