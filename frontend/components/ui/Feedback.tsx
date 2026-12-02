export function Spinner() {
    return (
        <div className="flex items-center justify-center h-64" role="status" aria-label="Loading">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        </div>
    );
}

export function Alert({ error, success }: { error?: string | null; success?: string | null }) {
    if (error) {
        return <div role="alert" className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">{error}</div>;
    }
    if (success) {
        return <div role="status" className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm">{success}</div>;
    }
    return null;
}

export function Empty({ children }: { children: React.ReactNode }) {
    return (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500 shadow-sm">
            {children}
        </div>
    );
}

export function StatCard({ label, value, color }: { label: string; value: React.ReactNode; color: string }) {
    return (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-medium text-slate-500 mb-1">{label}</h3>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
        </div>
    );
}

const badgeColors: Record<string, string> = {
    approved: "bg-green-100 text-green-700",
    accepted: "bg-green-100 text-green-700",
    verified: "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700",
    rejected: "bg-rose-100 text-rose-700",
    removed: "bg-rose-100 text-rose-700",
    fulfilled: "bg-blue-100 text-blue-700",
};

export function Badge({ status }: { status: string }) {
    return (
        <span className={`px-2 py-1 h-fit text-xs font-bold rounded-full capitalize ${badgeColors[status] ?? "bg-slate-100 text-slate-700"}`}>
            {status}
        </span>
    );
}

export const taka = (amount: number) => `৳ ${amount.toLocaleString("en-US")}`;

export const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
