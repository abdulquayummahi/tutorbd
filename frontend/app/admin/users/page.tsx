"use client";

import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { Alert, Empty, Spinner } from "@/components/ui/Feedback";

interface SystemUser {
    id: string;
    name: string;
    email: string;
    role: string;
    status: "Active" | "Suspended";
}

export default function UserManagementPage() {
    const { data: users, error, reload } = useApi<SystemUser[]>("/admin/users");
    const action = useAction();

    const toggle = (user: SystemUser) =>
        action.run(user.id, async () => {
            const status = user.status === "Active" ? "Suspended" : "Active";
            await apiClient.patch(`/admin/users/${user.id}/status`, { status });
            reload();
        });

    if (error) return <Alert error={error} />;
    if (!users) return <Spinner />;
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
            <Alert error={action.error} />
            {users.length === 0 && <Empty>No users yet.</Empty>}
            {users.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                            <tr>{["Name", "Email", "Role", "Status", "Action"].map((h) => <th key={h} className="px-6 py-4 font-medium">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 font-medium">{user.name}</td>
                                    <td className="px-6 py-4 text-slate-600">{user.email}</td>
                                    <td className="px-6 py-4 capitalize">{user.role}</td>
                                    <td className={`px-6 py-4 font-bold ${user.status === "Active" ? "text-emerald-600" : "text-rose-600"}`}>{user.status}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => toggle(user)} disabled={action.busy !== null} className="text-rose-600 font-medium hover:underline">
                                            {user.status === "Active" ? "Suspend" : "Restore"}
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
