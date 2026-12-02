"use client";

import { useState } from "react";
import apiClient from "@/lib/axios";
import { useAction } from "@/hooks/useAction";
import { Alert } from "@/components/ui/Feedback";

export default function ReportButton({ targetType, targetId }: { targetType: "tuition" | "tutor"; targetId: string }) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState("");
    const { busy, error, success, run } = useAction();

    if (success) return <Alert success={success} />;
    if (!open) {
        return (
            <button onClick={() => setOpen(true)} className="text-sm text-rose-600 hover:underline">
                Report
            </button>
        );
    }
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                run("report", () => apiClient.post("/reports", { targetType, targetId, reason }), "Report sent.");
            }}
            className="space-y-2"
        >
            <Alert error={error} />
            <input
                aria-label="Reason for the report"
                placeholder="What is wrong?"
                required
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            />
            <div className="flex gap-4">
                <button disabled={busy !== null} className="text-sm font-medium text-rose-600 hover:underline">Send report</button>
                <button type="button" onClick={() => setOpen(false)} className="text-sm text-slate-500 hover:underline">Cancel</button>
            </div>
        </form>
    );
}
