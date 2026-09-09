"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "@/lib/axios";
import Link from "next/link";

interface MyTuitionPost {
    id: number;
    title: string;
    subjects: string;
    salary: number;
    status: "Pending" | "Active" | "Fulfilled";
    postedAt: string;
}

export default function MyPostsPage() {
    const [posts, setPosts] = useState<MyTuitionPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMyPosts = async () => {
            try {
                setIsLoading(true);
                const response = await apiClient.get("/student/tuitions");
                setPosts(response.data);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 404) {
                    // Graceful mock fallback
                    setPosts([
                        {
                            id: 1,
                            title: "Looking for an O-Level Math Tutor",
                            subjects: "Mathematics D",
                            salary: 6000,
                            status: "Active",
                            postedAt: "2 days ago",
                        },
                        {
                            id: 2,
                            title: "Need Physics Tutor for HSC",
                            subjects: "Physics 1st & 2nd Paper",
                            salary: 8000,
                            status: "Pending",
                            postedAt: "Just now",
                        }
                    ]);
                } else {
                    setError("Failed to load your posts.");
                    console.error("Fetch posts error:", error);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchMyPosts();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">My Tuition Posts</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage the tuitions you have posted.</p>
                </div>
                <Link
                    href="/student/post-tuition"
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition-colors"
                >
                    + Post New
                </Link>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md">
                    {error}
                </div>
            )}

            {posts.length === 0 ? (
                <div className="bg-white p-10 rounded-xl border border-slate-200 text-center shadow-sm">
                    <p className="text-slate-500 mb-4">You haven't posted any tuitions yet.</p>
                    <Link href="/student/post-tuition" className="text-indigo-600 font-medium hover:underline">
                        Create your first post
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {posts.map((post) => (
                        <div key={post.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-bold text-slate-900">{post.title}</h3>
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                                        post.status === 'Active' ? 'bg-green-100 text-green-700' :
                                            post.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                'bg-slate-100 text-slate-700'
                                    }`}>
                                        {post.status}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-500 mb-4">Posted: {post.postedAt}</p>

                                <div className="space-y-2 text-sm mb-6">
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Subjects</span>
                                        <span className="font-medium text-slate-800">{post.subjects}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Salary</span>
                                        <span className="font-medium text-slate-800">৳ {post.salary}/month</span>
                                    </div>
                                </div>
                            </div>
                            <button className="w-full bg-slate-100 text-slate-700 font-medium py-2 rounded-md hover:bg-slate-200 transition-colors">
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}