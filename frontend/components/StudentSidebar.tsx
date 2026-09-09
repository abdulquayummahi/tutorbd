"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StudentSidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Dashboard", href: "/student/dashboard" },
        { name: "Post a Tuition", href: "/student/post-tuition" },
        { name: "My Posts", href: "/student/my-posts" },
        { name: "My Profile", href: "/student/profile" },
    ];

    return (
        <aside className="w-full md:w-64 bg-indigo-950 text-slate-100 flex-shrink-0">
            <div className="p-6">
                <h2 className="text-2xl font-bold text-indigo-400">TutorBD</h2>
                <p className="text-xs text-indigo-200 mt-1">Student Portal</p>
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
                                    ? "bg-indigo-600 text-white"
                                    : "text-indigo-200 hover:bg-indigo-900 hover:text-white"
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