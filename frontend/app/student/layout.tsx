import { ReactNode } from "react";
import StudentSidebar from "@/components/StudentSidebar";

export const metadata = {
    title: "Student Dashboard | TutorBD",
};

export default function StudentDashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <StudentSidebar />

            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8 shadow-sm">
                    <h1 className="text-lg font-semibold text-slate-800">Student Portal</h1>
                    <div className="flex items-center space-x-4">
                        <button className="text-sm font-medium text-red-600 hover:text-red-800 transition-colors">
                            Log Out
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-6 md:p-8 overflow-y-auto text-slate-900">
                    {children}
                </main>
            </div>
        </div>
    );
}