import Link from "next/link";

export default function LandingPage() {
  return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Public Header */}
        <header className="w-full bg-white shadow-sm h-16 flex items-center justify-between px-6 md:px-12">
          <h1 className="text-2xl font-bold text-blue-600">TutorBD</h1>
          <Link
              href="/login"
              className="text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
          >
            Sign In
          </Link>
        </header>

        {/* Hero Section */}
        <main className="flex-grow flex flex-col items-center justify-center text-center px-4">
          <h2 className="text-5xl font-black text-slate-900 tracking-tight mb-6">
            Find Your Perfect <span className="text-blue-600">Tutor</span> Today.
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10">
            The premier platform connecting students and qualified tutors across Bangladesh.
            Join our community to start learning or earning.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
                href="/register/student"
                className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-sm transition-all"
            >
              I am a Student
            </Link>
            <Link
                href="/register/tutor"
                className="px-8 py-3 bg-white text-slate-800 border border-slate-300 font-medium rounded-lg hover:bg-slate-50 shadow-sm transition-all"
            >
              I am a Tutor
            </Link>
          </div>
        </main>

        {/* Simple Footer */}
        <footer className="w-full bg-slate-900 text-slate-400 py-6 text-center text-sm">
          <p>© {new Date().getFullYear()} TutorBD. All rights reserved.</p>
        </footer>
      </div>
  );
}