"use client";

import { useState } from "react";
import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { Input } from "@/components/ui/Input";
import { Alert, Spinner } from "@/components/ui/Feedback";

interface Settings {
    commissionRate: number;
    maintenanceMode: boolean;
}

function SettingsForm({ initial }: { initial: Settings }) {
    const [form, setForm] = useState(initial);
    const { busy, error, success, run } = useAction();

    return (
        <form
            className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-6"
            onSubmit={(e) => {
                e.preventDefault();
                const { commissionRate, maintenanceMode } = form;
                run("save", () => apiClient.put("/admin/settings", { commissionRate, maintenanceMode }), "Settings saved.");
            }}
        >
            <Alert error={error} success={success} />
            <div>
                <Input
                    label="Platform Commission Rate (%)"
                    name="commissionRate"
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={form.commissionRate}
                    onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })}
                />
                <p className="text-xs text-slate-500 mt-1">Taken from tuitions where a tutor was hired.</p>
            </div>
            <label className="flex items-center justify-between border-t border-slate-100 pt-6 cursor-pointer">
                <span>
                    <span className="block text-sm font-medium text-slate-900">Maintenance Mode</span>
                    <span className="block text-xs text-slate-500">Only admins can log in.</span>
                </span>
                <input
                    type="checkbox"
                    className="h-5 w-5 accent-rose-600"
                    checked={form.maintenanceMode}
                    onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
                />
            </label>
            <button disabled={busy !== null} className="bg-rose-600 text-white px-6 py-2 rounded-md font-medium hover:bg-rose-700 disabled:bg-rose-400">
                {busy ? "Saving..." : "Save Settings"}
            </button>
        </form>
    );
}

export default function SystemSettingsPage() {
    const { data, error } = useApi<Settings>("/admin/settings");

    return (
        <div className="max-w-2xl space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">System Settings</h2>
            <Alert error={error} />
            {data ? <SettingsForm initial={data} /> : !error && <Spinner />}
        </div>
    );
}
