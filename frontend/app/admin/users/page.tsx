"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";

interface SystemUser {
    id: number;
    name: string;
    email: string;
    role: "Student" | "Tutor" | "Moderator";
    status: "Active" | "Suspended";
}

export default function UserManagementPage() {
    const [users, setUsers] = useState<SystemUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/admin/users");
                const data = response.data;

                // Defensive array checking
                if (Array.isArray(data)) setUsers(data);
                else if (data && Array.isArray(data.data)) setUsers(data.data);
                else setUsers([]);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    setUsers([
                        { id: 1, name: "Rakib Hasan", email: "rakib@example.com", role: "Tutor", status: "Active" },
                        { id: 2, name: "Sadia Rahman", email: "sadia@example.com", role: "Student", status: "Active" },
                        { id: 3, name: "John Mod", email: "mod@tutorbd.com", role: "Moderator", status: "Suspended" },
                    ]);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchUsers();
    }, []);

    if (isLoading) {
        return <div className="flex justify-center h-64 items-center"><div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div></div>;
    }

    const safeUsers = Array.isArray(users) ? users : [];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4 font-medium">Name</th>
                        <th className="px-6 py-4 font-medium">Email</th>
                        <th className="px-6 py-4 font-medium">Role</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium">Action</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                    {safeUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50 text-slate-900">
                            <td className="px-6 py-4 font-medium">{user.name}</td>
                            <td className="px-6 py-4 text-slate-600">{user.email}</td>
                            <td className="px-6 py-4">
                                <span className="bg-slate-100 px-2 py-1 rounded text-xs font-bold uppercase text-slate-600">{user.role}</span>
                            </td>
                            <td className="px-6 py-4">
                                    <span className={user.status === "Active" ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>
                                        {user.status}
                                    </span>
                            </td>
                            <td className="px-6 py-4">
                                <button className="text-rose-600 font-medium hover:underline">
                                    {user.status === "Active" ? "Suspend" : "Restore"}
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}