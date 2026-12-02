"use client";

import { useApi } from "@/hooks/useApi";
import ProfileForm from "@/components/ProfileForm";
import { Alert, Spinner } from "@/components/ui/Feedback";

const fields = [
    { name: "firstName", label: "First Name" },
    { name: "lastName", label: "Last Name" },
    { name: "phone", label: "Phone Number" },
    { name: "address", label: "Address" },
];

export default function StudentProfilePage() {
    const { data, error, reload } = useApi<Record<string, string>>("/student/profile");

    if (error) return <Alert error={error} />;
    if (!data) return <Spinner />;
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">{data.firstName} {data.lastName}</h3>
                <p className="text-slate-500 mb-6">{data.gradeLevel} · {data.email}</p>
                <ProfileForm url="/student/profile" fields={fields} values={data} onSaved={reload} />
            </div>
        </div>
    );
}
