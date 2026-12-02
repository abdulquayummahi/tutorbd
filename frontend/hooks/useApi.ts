"use client";

import { useCallback, useEffect, useState } from "react";
import apiClient, { errorMessage } from "@/lib/axios";

// Loads data from the API. Call reload() after a change.
export function useApi<T>(url: string) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let active = true;
        apiClient
            .get<T>(url)
            .then((res) => {
                if (!active) return;
                setData(res.data);
                setError(null);
            })
            .catch((err) => active && setError(errorMessage(err)));
        return () => {
            active = false;
        };
    }, [url, version]);

    const reload = useCallback(() => setVersion((v) => v + 1), []);
    return { data, error, reload };
}
