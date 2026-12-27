import { BarChart3 } from "lucide-react";

export default function PredictionResult({
  result,
}) {
  if (!result) return null;

  return (
    <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

      <div className="mb-3 flex items-center gap-2">

        <BarChart3
          size={18}
          className="text-amber-400"
        />

        <h3 className="text-sm font-semibold">
          Latest Over Result
        </h3>

      </div>

      <p className="text-xs text-slate-400">
        Innings {result.innings} · Over {result.over}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-3">

        <div className="rounded-lg bg-slate-950/50 p-3 text-center">

          <p className="text-xs text-slate-400">
            Actual runs
          </p>

          <p className="mt-1 text-2xl font-bold">
            {result.actual_runs}
          </p>

        </div>

        <div className="rounded-lg bg-slate-950/50 p-3 text-center">

          <p className="text-xs text-slate-400">
            Winning bucket
          </p>

          <p className="mt-1 text-2xl font-bold text-amber-400">
            {result.actual_bucket}
          </p>

        </div>

      </div>

      <p className="mt-3 text-xs text-slate-400">
        {result.settled_count} predictions settled
      </p>

    </section>
  );
}
