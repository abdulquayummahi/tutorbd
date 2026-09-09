"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminSidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Overview", href: "/admin/dashboard" },
        { name: "Staff Management", href: "/admin/staff" },
        { name: "User Management", href: "/admin/users" },
        { name: "System Settings", href: "/admin/settings" },
    ];

    return (
        <aside className="w-full md:w-64 bg-slate-950 text-slate-100 flex-shrink-0">
            <div className="p-6">
                <h2 className="text-2xl font-bold text-rose-500">TutorBD</h2>
                <p className="text-xs text-slate-400 mt-1">Administrator Portal</p>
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
                                    ? "bg-rose-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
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