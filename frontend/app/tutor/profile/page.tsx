"use client";

import { useApi } from "@/hooks/useApi";
import ProfileForm from "@/components/ProfileForm";
import { Alert, Badge, Spinner } from "@/components/ui/Feedback";

const fields = [
    { name: "fullName", label: "Full Name" },
    { name: "highestEducation", label: "Highest Education" },
    { name: "preferredSubjects", label: "Preferred Subjects" },
    { name: "phone", label: "Phone Number" },
    { name: "address", label: "Address" },
];

export default function TutorProfilePage() {
    const { data, error, reload } = useApi<Record<string, string>>("/tutors/profile");

    if (error) return <Alert error={error} />;
    if (!data) return <Spinner />;
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    {data.fullName} <Badge status={data.verificationStatus} />
                </h3>
                <p className="text-slate-500">{data.email}</p>
                <p className="text-xs text-slate-500 mb-6">If you change your name or education, a moderator must verify you again.</p>
                <ProfileForm url="/tutors/profile" fields={fields} values={data} onSaved={reload} />
            </div>
        </div>
    );
}
