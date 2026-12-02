import { ReactNode } from "react";
import LogoutButton from "@/components/LogoutButton";
import RoleGuard from "@/components/RoleGuard";
import TutorSidebar from "@/components/TutorSidebar";

export const metadata = {
    title: "Tutor Dashboard | TutorBD",
};

export default function TutorDashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            {/* Dynamic Sidebar Component */}
            <TutorSidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8">
                    <h1 className="text-lg font-semibold text-slate-800">Tutor Portal</h1>
                    <div className="flex items-center space-x-4">
                        <LogoutButton />
                    </div>
                </header>

                {/* Dynamic Page Content */}
                <main className="flex-1 p-6 md:p-8 overflow-y-auto text-slate-900">
                    <RoleGuard roles={["tutor"]}>{children}</RoleGuard>
                </main>
            </div>
        </div>
    );
}