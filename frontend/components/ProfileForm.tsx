"use client";

import { useState } from "react";
import apiClient from "@/lib/axios";
import { useAction } from "@/hooks/useAction";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Feedback";

interface Props {
    url: string;
    fields: { name: string; label: string }[];
    values: Record<string, string>;
    onSaved: () => void;
}

export default function ProfileForm({ url, fields, values, onSaved }: Props) {
    const [form, setForm] = useState(() => Object.fromEntries(fields.map((f) => [f.name, values[f.name] ?? ""])));
    const { busy, error, success, run } = useAction();

    return (
        <form
            className="space-y-5"
            onSubmit={(e) => {
                e.preventDefault();
                run(
                    "save",
                    async () => {
                        await apiClient.patch(url, form);
                        onSaved();
                    },
                    "Profile saved."
                );
            }}
        >
            <Alert error={error} success={success} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {fields.map((f) => (
                    <Input
                        key={f.name}
                        name={f.name}
                        label={f.label}
                        required
                        value={form[f.name]}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    />
                ))}
            </div>
            <div className="flex justify-end">
                <button
                    disabled={busy !== null}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 disabled:bg-blue-400"
                >
                    {busy ? "Saving..." : "Save Profile"}
                </button>
            </div>
        </form>
    );
}
