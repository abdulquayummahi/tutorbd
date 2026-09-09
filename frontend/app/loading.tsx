// app/loading.tsx
export default function GlobalLoading() {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mb-4"></div>
            <h2 className="text-xl font-bold text-slate-800">Loading TutorBD...</h2>
            <p className="text-slate-500 text-sm mt-1">Please wait while we prepare your dashboard.</p>
        </div>
    );
}