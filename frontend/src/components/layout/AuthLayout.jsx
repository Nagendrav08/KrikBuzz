import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthLayout({
  title,
  subtitle,
  children,
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div className="w-full max-w-md">

        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <Activity
            size={32}
            className="text-emerald-400"
          />

          <span className="text-3xl font-bold">
            KrikBuzz
            <span className="text-emerald-400">
              {" "}Live
            </span>
          </span>
        </Link>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">

          <h1 className="text-2xl font-bold">
            {title}
          </h1>

          <p className="mb-6 mt-2 text-sm text-slate-400">
            {subtitle}
          </p>

          {children}

        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Real-time cricket. Smarter insights.
        </p>

      </div>
    </main>
  );
}
