import { Trophy, Medal, RefreshCw } from "lucide-react";

import Card from "../common/Card";
import EmptyState from "../common/EmptyState";

import { useAuth } from "../../hooks/useAuth";

export default function Leaderboard({ leaderboard = [], onRefresh, status }) {
  const { user } = useAuth();

  function getRankColor(rank) {
    if (rank === 1) {
      return "bg-amber-500/10 text-amber-400";
    }

    if (rank === 2) {
      return "bg-slate-400/10 text-slate-300";
    }

    if (rank === 3) {
      return "bg-orange-500/10 text-orange-400";
    }

    return "bg-slate-800 text-slate-400";
  }

  return (
    <Card
      title="Live Leaderboard"
      icon={Trophy}
      action={
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh leaderboard"
          title="Refresh leaderboard"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <RefreshCw size={16} />
        </button>
      }
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs text-slate-400">Top cricket predictors</span>

        <span
          className={`text-xs font-medium ${
            status === "connected" ? "text-emerald-400" : "text-amber-400"
          }`}
        >
          {status === "connected" ? "● LIVE" : "Offline"}
        </span>
      </div>

      {leaderboard.length === 0 ? (
        <EmptyState
          title="No rankings yet"
          message="Rankings will appear after predictions are settled."
        />
      ) : (
        <div
          tabIndex={0}
          aria-label="Fan rankings"
          className="max-h-[420px] space-y-2 overflow-y-auto"
        >
          {leaderboard.map((entry) => {
            const isCurrentUser = entry.user_id === user?.id;

            return (
              <div
                key={entry.user_id}
                className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 ${
                  isCurrentUser
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-slate-800 bg-slate-950/50"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${getRankColor(
                    entry.rank,
                  )}`}
                >
                  {entry.rank === 1 ? <Trophy size={17} /> : entry.rank}
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-300">
                  {entry.name?.charAt(0).toUpperCase() || "?"}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {entry.name}

                    {isCurrentUser && (
                      <span className="ml-1 text-xs text-emerald-400">
                        (You)
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-slate-500">
                    {entry.total_predictions} predictions
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-bold tabular-nums text-emerald-400">
                    {entry.points}
                  </p>

                  <p className="text-[10px] text-slate-500">POINTS</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex items-center justify-center gap-2 border-t border-slate-800 pt-4">
        <Medal size={15} className="text-amber-400" />

        <p className="text-xs text-slate-500">
          Rankings update after each over
        </p>
      </div>
    </Card>
  );
}
