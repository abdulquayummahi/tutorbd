"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ModeratorSidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Overview", href: "/moderator/dashboard" },
        { name: "Pending Approvals", href: "/moderator/approvals" }, // Added new route
        { name: "Verify Tutors", href: "/moderator/verifications" },
        { name: "Reported Posts", href: "/moderator/reports" },
    ];

    return (
        <aside className="w-full md:w-64 bg-fuchsia-950 text-fuchsia-50 flex-shrink-0">
            <div className="p-6">
                <h2 className="text-2xl font-bold text-fuchsia-400">TutorBD</h2>
                <p className="text-xs text-fuchsia-200 mt-1">Moderator Portal</p>
            </div>
            <nav className="mt-6 flex flex-col space-y-1 px-4">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`px-4 py-2.5 rounded-md font-medium transition-colors ${
                                isActive
                                    ? "bg-fuchsia-600 text-white"
                                    : "text-fuchsia-200 hover:bg-fuchsia-800 hover:text-white"
                            }`}
                        >
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}