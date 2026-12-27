import { Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950">

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6">

        <div className="flex items-center gap-2">
          <Activity
            size={19}
            className="text-emerald-400"
          />

          <span className="text-sm font-semibold">
            KrikBuzz Live
          </span>
        </div>

        <p className="text-center text-xs text-slate-500">
          Simulated cricket data for demonstration purposes.
        </p>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} KrikBuzz
        </p>

      </div>

    </footer>
  );
}
