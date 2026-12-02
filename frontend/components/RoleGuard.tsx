"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApi } from "@/hooks/useApi";
import { Alert, Spinner } from "@/components/ui/Feedback";

// Sends people to their own area. The API checks every request as well.
export default function RoleGuard({ roles, children }: { roles: string[]; children: React.ReactNode }) {
    const router = useRouter();
    const { data: user, error } = useApi<{ role: string }>("/auth/me");
    const allowed = user !== null && roles.includes(user.role);

    useEffect(() => {
        if (user && !allowed) router.replace(`/${user.role}/dashboard`);
    }, [user, allowed, router]);

    if (error) return <Alert error={error} />;
    return allowed ? <>{children}</> : <Spinner />;
}
