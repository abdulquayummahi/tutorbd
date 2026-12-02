"use client";

import apiClient from "@/lib/axios";

export default function LogoutButton() {
    const logout = async () => {
        try {
            await apiClient.post("/auth/logout");
            window.location.href = "/login";
        } catch {
            alert("Could not log out. Please try again.");
        }
    };

    return (
        <button onClick={logout} className="text-sm font-medium text-red-600 hover:text-red-800 transition-colors">
            Log Out
        </button>
    );
}
