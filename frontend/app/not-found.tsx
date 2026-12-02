"use client";

import Link from "next/link";

export default function NotFound() {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
            <h1 className="text-9xl font-black text-slate-200">404</h1>
            <h2 className="text-3xl font-bold text-slate-900 mt-4">Page Not Found</h2>
            <p className="text-slate-500 mt-2 max-w-md mx-auto">
                Oops! The page you are looking for doesn&apos;t exist or has been moved.
                Let&apos;s get you back to safety.
            </p>
            <div className="mt-8 flex space-x-4">
                <Link
                    href="/login"
                    className="bg-blue-600 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 transition-colors shadow-sm"
                >
                    Go to Login
                </Link>
                <button
                    onClick={() => window.history.back()}
                    className="bg-white text-slate-700 border border-slate-300 px-6 py-3 rounded-md font-medium hover:bg-slate-50 transition-colors shadow-sm"
                >
                    Go Back
                </button>
            </div>
        </div>
    );
}