"use client";

import { useState } from "react";
import { errorMessage } from "@/lib/axios";

// Runs a button action, shows which one is busy, and keeps the result message.
export function useAction() {
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const run = async (key: string, action: () => Promise<unknown>, done?: string) => {
        setBusy(key);
        setError(null);
        setSuccess(null);
        try {
            await action();
            if (done) setSuccess(done);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(null);
        }
    };

    return { busy, error, success, run };
}
