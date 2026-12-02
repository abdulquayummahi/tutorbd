"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { createStaffSchema, type CreateStaffFormValues } from "@/lib/validations";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Alert, Spinner } from "@/components/ui/Feedback";

interface StaffMember {
    id: string;
    name: string;
    email: string;
    role: string;
}

export default function StaffManagementPage() {
    const { data: staff, error, reload } = useApi<StaffMember[]>("/admin/staff");
    const { data: me } = useApi<{ id: string }>("/auth/me");
    const action = useAction();
    const { register, handleSubmit, formState: { errors }, reset } = useForm<CreateStaffFormValues>({
        resolver: zodResolver(createStaffSchema),
    });

    const create = (data: CreateStaffFormValues) =>
        action.run(
            "create",
            async () => {
                await apiClient.post("/admin/staff", data);
                reset();
                reload();
            },
            "Account created."
        );

    const revoke = (member: StaffMember) => {
        if (!confirm(`Permanently delete the account of ${member.name}?`)) return;
        action.run(
            member.id,
            async () => {
                await apiClient.delete(`/admin/staff/${member.id}`);
                reload();
            },
            "Access revoked."
        );
    };

    if (error) return <Alert error={error} />;
    if (!staff) return <Spinner />;
    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-slate-900">Staff Management</h2>
            <Alert error={action.error} success={action.success} />

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Create New Admin/Moderator</h3>
                <form onSubmit={handleSubmit(create)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Full Name" error={errors.fullName?.message} {...register("fullName")} />
                    <Input label="Email Address" type="email" error={errors.email?.message} {...register("email")} />
                    <Input label="Temporary Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
                    <Select
                        label="Assign Role"
                        placeholder="Select Role"
                        defaultValue=""
                        options={[{ value: "moderator", label: "Moderator" }, { value: "admin", label: "Admin" }]}
                        error={errors.role?.message}
                        {...register("role")}
                    />
                    <div className="md:col-span-2 pt-2">
                        <button disabled={action.busy !== null} className="bg-rose-600 text-white px-6 py-2 rounded-md font-medium hover:bg-rose-700 disabled:bg-rose-400">
                            {action.busy === "create" ? "Creating..." : "Create Staff Account"}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>{["Name", "Email", "Role", "Action"].map((h) => <th key={h} className="px-6 py-4 font-medium">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {staff.map((member) => (
                            <tr key={member.id}>
                                <td className="px-6 py-4 font-medium">{member.name}</td>
                                <td className="px-6 py-4 text-slate-600">{member.email}</td>
                                <td className="px-6 py-4 capitalize">{member.role}</td>
                                <td className="px-6 py-4">
                                    {member.id === me?.id ? (
                                        <span className="text-slate-400">You</span>
                                    ) : (
                                        <button onClick={() => revoke(member)} disabled={action.busy !== null} className="text-rose-600 font-medium hover:underline">
                                            Revoke Access
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
