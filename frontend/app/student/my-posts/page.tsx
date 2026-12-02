"use client";

import Link from "next/link";
import apiClient from "@/lib/axios";
import { useApi } from "@/hooks/useApi";
import { useAction } from "@/hooks/useAction";
import { Alert, Badge, Empty, Spinner, formatDate, taka } from "@/components/ui/Feedback";

interface Applicant {
    id: string;
    status: string;
    tutorId: string;
    tutorName: string;
    education: string;
    verified: boolean;
    phone?: string;
    email?: string;
}

interface Post {
    id: string;
    title: string;
    subjects: string;
    salary: number;
    status: string;
    createdAt: string;
    applications: Applicant[];
}

export default function MyPostsPage() {
    const { data: posts, error, reload } = useApi<Post[]>("/student/posts");
    const action = useAction();

    const answer = (appId: string, status: "accepted" | "rejected") =>
        action.run(appId, async () => {
            await apiClient.patch(`/tuitions/applications/${appId}/status`, { status });
            reload();
        });

    const remove = (post: Post) => {
        if (!confirm(`Delete "${post.title}"? Its applications are deleted too.`)) return;
        action.run(
            post.id,
            async () => {
                await apiClient.delete(`/tuitions/${post.id}`);
                reload();
            },
            "Post deleted."
        );
    };

    if (error) return <Alert error={error} />;
    if (!posts) return <Spinner />;
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-900">My Tuition Posts</h2>
                <Link href="/student/post-tuition" className="bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700">
                    + Post New
                </Link>
            </div>
            <Alert error={action.error} success={action.success} />
            {posts.length === 0 && <Empty>You have not posted any tuitions yet.</Empty>}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                {posts.map((post) => (
                    <div key={post.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                        <div className="flex justify-between gap-4">
                            <h3 className="text-lg font-bold text-slate-900">{post.title}</h3>
                            <Badge status={post.status} />
                        </div>
                        <p className="text-sm text-slate-500">
                            {post.subjects} · {taka(post.salary)}/month · {formatDate(post.createdAt)}
                        </p>

                        <div>
                            <h4 className="text-sm font-bold text-slate-700 mb-2">Applicants ({post.applications.length})</h4>
                            {post.applications.map((a) => (
                                <div key={a.id} className="border-t border-slate-100 py-3 flex flex-wrap justify-between items-center gap-3 text-sm">
                                    <div>
                                        <Link href={`/tutors/${a.tutorId}`} className="font-medium text-indigo-600 hover:underline">{a.tutorName}</Link>
                                        {a.verified && <span className="ml-2 text-xs font-bold text-blue-700">Verified</span>}
                                        <p className="text-slate-500">{a.education}</p>
                                        {a.phone && <p className="text-slate-700">{a.phone} · {a.email}</p>}
                                    </div>
                                    {a.status === "pending" && post.status === "approved" ? (
                                        <div className="space-x-2">
                                            <button onClick={() => answer(a.id, "accepted")} disabled={action.busy !== null} className="bg-emerald-600 text-white px-3 py-1.5 rounded font-medium hover:bg-emerald-700">
                                                Hire
                                            </button>
                                            <button onClick={() => answer(a.id, "rejected")} disabled={action.busy !== null} className="bg-slate-200 px-3 py-1.5 rounded font-medium hover:bg-slate-300">
                                                Reject
                                            </button>
                                        </div>
                                    ) : (
                                        <Badge status={a.status} />
                                    )}
                                </div>
                            ))}
                        </div>

                        {!["fulfilled", "removed"].includes(post.status) && (
                            <button onClick={() => remove(post)} disabled={action.busy !== null} className="text-sm text-rose-600 hover:underline">
                                Delete post
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
