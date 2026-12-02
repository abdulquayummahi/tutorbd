"use client";

import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { Alert, Empty, Spinner, taka } from "@/components/ui/Feedback";

interface PendingTuition {
    id: string;
    title: string;
    studentName: string;
    subjects: string;
    salary: number;
}

export default function ModeratorApprovalsPage() {
    const { data: pending, error, reload } = useApi<PendingTuition[]>("/moderators/tuitions/pending");
    const action = useAction();

    const answer = (id: string, status: "approved" | "rejected") =>
        action.run(id, async () => {
            await apiClient.patch(`/moderators/tuitions/${id}/status`, { status });
            reload();
        });

    if (error) return <Alert error={error} />;
    if (!pending) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Pending Tuition Posts ({pending.length})</h2>
            <Alert error={action.error} />
            {pending.length === 0 && <Empty>All caught up! No posts to approve.</Empty>}
            {pending.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                            <tr>{["Post Title", "Student", "Subjects", "Salary", "Actions"].map((h) => <th key={h} className="px-6 py-4 font-medium">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {pending.map((item) => (
                                <tr key={item.id}>
                                    <td className="px-6 py-4 font-medium">{item.title}</td>
                                    <td className="px-6 py-4 text-slate-600">{item.studentName}</td>
                                    <td className="px-6 py-4 text-slate-600">{item.subjects}</td>
                                    <td className="px-6 py-4 font-medium text-emerald-600 whitespace-nowrap">{taka(item.salary)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap space-x-2">
                                        <button onClick={() => answer(item.id, "approved")} disabled={action.busy !== null} className="bg-emerald-600 text-white px-4 py-2 rounded font-medium hover:bg-emerald-700 disabled:bg-emerald-400">
                                            Approve
                                        </button>
                                        <button onClick={() => answer(item.id, "rejected")} disabled={action.busy !== null} className="bg-slate-200 text-slate-800 px-4 py-2 rounded font-medium hover:bg-slate-300">
                                            Reject
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
