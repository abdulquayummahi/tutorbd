"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import apiClient from "@/lib/axios";

// Schema for creating new Admins or Moderators
const createStaffSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["Admin", "Moderator"], { required_error: "Role is required" }),
});

type CreateStaffFormValues = z.infer<typeof createStaffSchema>;

interface StaffMember {
    id: number;
    name: string;
    email: string;
    role: "Admin" | "Moderator";
    createdAt: string;
}

export default function StaffManagementPage() {
    const [staffList, setStaffList] = useState<StaffMember[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [serverError, setServerError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<CreateStaffFormValues>({
        resolver: zodResolver(createStaffSchema),
    });

    // Fetch existing staff
    useEffect(() => {
        const fetchStaff = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/admin/staff");

                const data = response.data;
                if (Array.isArray(data)) setStaffList(data);
                else if (data && Array.isArray(data.data)) setStaffList(data.data);
                else setStaffList([]);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Mock Fallback
                    setStaffList([
                        { id: 1, name: "Super Admin", email: "admin@tutorbd.com", role: "Admin", createdAt: "2026-01-01" },
                        { id: 2, name: "Mod Jane", email: "jane.mod@tutorbd.com", role: "Moderator", createdAt: "2026-05-12" },
                    ]);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchStaff();
    }, []);

    // Handle creating new staff
    const onSubmit = async (data: CreateStaffFormValues) => {
        setServerError(null);
        setSuccessMessage(null);
        try {
            const response = await apiClient.post("/admin/staff", data);
            setSuccessMessage(`${data.role} account created successfully!`);
            reset();

            // Optimistically add to list (assuming response returns the new user with an ID)
            const newStaff = response.data?.user || { id: Math.random(), ...data, createdAt: new Date().toISOString().split('T')[0] };
            setStaffList((prev) => [...prev, newStaff]);
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                // Mock Success
                setSuccessMessage(`(Mock) ${data.role} created successfully!`);
                setStaffList((prev) => [...prev, { id: Math.random(), ...data, createdAt: "Just now" }]);
                reset();
            } else if (axios.isAxiosError(error)) {
                setServerError(error.response?.data?.message || "Failed to create staff account.");
            }
        }
    };

    if (isLoading) {
        return <div className="flex justify-center h-64 items-center"><div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div></div>;
    }

    const safeStaffList = Array.isArray(staffList) ? staffList : [];

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-slate-900">Staff Management</h2>

            {/* Create Staff Form */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Create New Admin/Moderator</h3>

                {serverError && <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">{serverError}</div>}
                {successMessage && <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm">{successMessage}</div>}

                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input type="text" {...register("name")} className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.name ? 'border-red-500' : 'border-slate-300 focus:ring-rose-200'}`} />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <input type="email" {...register("email")} className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.email ? 'border-red-500' : 'border-slate-300 focus:ring-rose-200'}`} />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Temporary Password</label>
                        <input type="password" {...register("password")} className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.password ? 'border-red-500' : 'border-slate-300 focus:ring-rose-200'}`} />
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Assign Role</label>
                        <select {...register("role")} className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.role ? 'border-red-500' : 'border-slate-300 focus:ring-rose-200'}`}>
                            <option value="">Select Role</option>
                            <option value="Moderator">Moderator</option>
                            <option value="Admin">Admin</option>
                        </select>
                        {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
                    </div>
                    <div className="md:col-span-2 pt-2">
                        <button type="submit" disabled={isSubmitting} className="bg-rose-600 text-white px-6 py-2 rounded-md font-medium hover:bg-rose-700 disabled:bg-rose-400 transition-colors">
                            {isSubmitting ? "Creating..." : "Create Staff Account"}
                        </button>
                    </div>
                </form>
            </div>

            {/* List Existing Staff */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4 font-medium">Name</th>
                        <th className="px-6 py-4 font-medium">Email</th>
                        <th className="px-6 py-4 font-medium">Role</th>
                        <th className="px-6 py-4 font-medium">Action</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                    {safeStaffList.map((member) => (
                        <tr key={member.id} className="hover:bg-slate-50 text-slate-900">
                            <td className="px-6 py-4 font-medium">{member.name}</td>
                            <td className="px-6 py-4 text-slate-600">{member.email}</td>
                            <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${member.role === 'Admin' ? 'bg-rose-100 text-rose-700' : 'bg-fuchsia-100 text-fuchsia-700'}`}>
                                        {member.role}
                                    </span>
                            </td>
                            <td className="px-6 py-4">
                                <button className="text-slate-500 hover:text-rose-600 font-medium hover:underline">Revoke Access</button>
                            </td>
                        </tr>
                    ))}
                    {safeStaffList.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-6 py-8 text-center text-slate-500">No staff members found.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}