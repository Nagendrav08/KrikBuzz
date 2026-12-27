
import {
  Radio,
  Activity,
  Target,
  Layers,
} from "lucide-react";

export default function AdminMatchOverview({ match }) {

  if (!match) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
        No active match available.
      </div>
    );
  }

  const progress = Math.min(
    100,
    Math.max(
      0,
      (match.legal_balls / (match.max_overs * 6)) * 100
    )
  );

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">

      <div className="flex items-center justify-between border-b border-slate-800 p-5">

        <h2 className="flex items-center gap-2 font-semibold">
          <Radio size={19} className="text-emerald-400" />
          Live Match Overview
        </h2>

        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium uppercase text-emerald-400">
          {match.status}
        </span>

      </div>

      <div className="space-y-6 p-5 sm:p-6">

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">

          <div>
            <p className="text-sm text-slate-400">
              Batting team
            </p>

            <h3 className="mt-1 text-lg font-semibold">
              {match.batting_team}
            </h3>

            <p className="mt-2 text-3xl font-bold sm:text-4xl">
              {match.total_runs}/{match.wickets}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {match.overs} overs
            </p>
          </div>

          <span className="text-sm text-slate-500">
            VS
          </span>

          <div className="text-right">
            <p className="text-sm text-slate-400">
              Bowling team
            </p>

            <h3 className="mt-1 text-lg font-semibold">
              {match.bowling_team}
            </h3>
          </div>

        </div>

        <div>

          <div className="mb-2 flex justify-between text-xs text-slate-400">
            <span>Innings progress</span>
            <span>
              {match.overs} / {match.max_overs} overs
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Innings progress"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-center">

          <div>
            <Activity
              size={18}
              className="mx-auto mb-2 text-emerald-400"
            />

            <p className="text-xs text-slate-400">
              Run Rate
            </p>

            <p className="mt-1 text-lg font-bold">
              {Number(match.run_rate).toFixed(2)}
            </p>
          </div>

          <div className="border-x border-slate-800">
            <Target
              size={18}
              className="mx-auto mb-2 text-emerald-400"
            />

            <p className="text-xs text-slate-400">
              Wickets
            </p>

            <p className="mt-1 text-lg font-bold">
              {match.wickets}/10
            </p>
          </div>

          <div>
            <Layers
              size={18}
              className="mx-auto mb-2 text-emerald-400"
            />

            <p className="text-xs text-slate-400">
              Innings
            </p>

            <p className="mt-1 text-lg font-bold">
              {match.innings}
            </p>
          </div>

        </div>

      </div>

    </section>
  );
}
