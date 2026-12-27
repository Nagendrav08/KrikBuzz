import {
  Activity,
  Gauge,
  Target,
  Layers,
} from "lucide-react";

import Card from "../common/Card";
import TeamScore from "./TeamScore";
import BallIndicator from "./BallIndicator";

export default function LiveScoreboard({
  match,
  balls,
}) {
  const recentBalls = balls
    .filter(
      (ball) => ball.innings === match.innings
    )
    .slice(-6);

  const progress = Math.min(
    100,
    (match.legal_balls /
      (match.max_overs * 6)) * 100
  );

  const stats = [
    {
      label: "Run Rate",
      value: Number(match.run_rate).toFixed(2),
      icon: Gauge,
    },
    {
      label: "Wickets",
      value: `${match.wickets}/10`,
      icon: Target,
    },
    {
      label: "Innings",
      value: match.innings,
      icon: Layers,
    },
  ];

  return (
    <Card
      title="Live Scoreboard"
      icon={Activity}
    >

      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">

        <p className="text-sm font-medium text-slate-300">
          {match.team_a} vs {match.team_b}
        </p>

        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
          T20 Simulation
        </span>

      </div>

      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto_1fr]">

        <TeamScore
          team={match.batting_team}
          batting={true}
          runs={match.total_runs}
          wickets={match.wickets}
          overs={match.overs}
        />

        <span className="hidden text-sm font-bold text-slate-600 sm:block">
          VS
        </span>

        <TeamScore
          team={match.bowling_team}
          batting={false}
        />

      </div>

      <div className="mt-6">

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
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

      </div>

      <div className="my-6 grid grid-cols-3 divide-x divide-slate-800 rounded-xl border border-slate-800 bg-slate-950/50 py-4">

        {stats.map((stat) => (
          <div
            key={stat.label}
            className="px-2 text-center"
          >
            <stat.icon
              size={17}
              className="mx-auto mb-2 text-emerald-400"
              aria-hidden="true"
            />

            <p className="text-xs text-slate-400">
              {stat.label}
            </p>

            <p className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">
              {stat.value}
            </p>
          </div>
        ))}

      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <p className="mb-2 text-xs font-medium text-slate-400">
            Recent deliveries
          </p>

          <div className="flex flex-wrap gap-2">

            {recentBalls.map((ball) => (
              <BallIndicator
                key={ball.seq}
                ball={ball}
              />
            ))}

            {recentBalls.length === 0 && (
              <p className="text-sm text-slate-500">
                Waiting for deliveries...
              </p>
            )}

          </div>
        </div>

        <div className="text-right">

          <p className="text-xs text-slate-500">
            Latest sequence
          </p>

          <p className="mt-1 font-mono text-sm text-emerald-400">
            #{match.last_seq}
          </p>

        </div>

      </div>

    </Card>
  );
}
