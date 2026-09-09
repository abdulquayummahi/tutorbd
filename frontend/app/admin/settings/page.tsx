"use client";

import { useState } from "react";

export default function SystemSettingsPage() {
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaved(false);
        // Mock save action
        setTimeout(() => {
            setIsSaving(false);
            setSaved(true);
        }, 1000);
    };

    return (
        <div className="max-w-2xl space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">System Settings</h2>

            {saved && (
                <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm font-medium">
                    Settings saved successfully!
                </div>
            )}

            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <form onSubmit={handleSave} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Platform Commission Rate (%)</label>
                        <input
                            type="number"
                            defaultValue={10}
                            className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-200"
                        />
                        <p className="text-xs text-slate-500 mt-1">Percentage taken from completed tuitions.</p>
                    </div>

                    <div className="border-t border-slate-100 pt-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-medium text-slate-900">Maintenance Mode</h3>
                            <p className="text-xs text-slate-500">Prevent non-admins from logging in.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                        </label>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="bg-rose-600 text-white px-6 py-2 rounded-md font-medium hover:bg-rose-700 transition-colors disabled:bg-rose-400"
                        >
                            {isSaving ? "Saving Changes..." : "Save Settings"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}