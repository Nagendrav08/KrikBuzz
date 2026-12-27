import { useState } from "react";

import {
  Radio,
  Sparkles,
} from "lucide-react";

import Card from "../common/Card";
import EmptyState from "../common/EmptyState";
import BallCard from "./BallCard";

export default function BallFeed({
  balls = [],
  innings,
  status,
}) {
  const [filter, setFilter] = useState("all");

  const currentBalls = balls.filter(
    (ball) => ball.innings === innings
  );

  const filters = [
    { label: "All balls", value: "all" },
    { label: "Boundaries", value: "boundaries" },
    { label: "Wickets", value: "wickets" },
    { label: "Extras", value: "extras" },
  ];

  const filteredBalls = currentBalls.filter(
    (ball) => {
      if (filter === "boundaries") {
        return ball.runs === 4 || ball.runs === 6;
      }

      if (filter === "wickets") {
        return ball.is_wicket;
      }

      if (filter === "extras") {
        return ball.extras > 0;
      }

      return true;
    }
  );

  const latestBalls = [...filteredBalls]
    .sort((a, b) => b.seq - a.seq)
    .slice(0, 50);

  return (
    <Card
      title="Ball-by-ball Commentary"
      icon={Radio}
      action={
        <span
          className={`shrink-0 text-xs font-semibold ${
            status === "connected"
              ? "text-emerald-400"
              : "text-amber-400"
          }`}
        >
          {status === "connected"
            ? "● LIVE"
            : "RECONNECTING"}
        </span>
      }
    >

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

        <p className="text-xs text-slate-400">
          Innings {innings} · Latest deliveries
        </p>

        <span className="flex items-center gap-1 text-xs text-violet-400">
          <Sparkles size={14} />
          AI Powered
        </span>

      </div>

      <div
        role="group"
        aria-label="Filter deliveries"
        className="mb-4 flex flex-wrap gap-2"
      >

        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
              filter === item.value
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-slate-700 text-slate-400 hover:bg-slate-800"
            }`}
          >
            {item.label}
          </button>
        ))}

      </div>

      {latestBalls.length === 0 ? (
        <EmptyState
          title="No deliveries to display"
          message="Matching deliveries will appear here."
        />
      ) : (
        <div
          tabIndex={0}
          aria-label="Recent ball commentary"
          className="max-h-[600px] space-y-3 overflow-y-auto pr-1"
        >

          {latestBalls.map((ball) => (
            <BallCard
              key={ball.seq}
              ball={ball}
            />
          ))}

        </div>
      )}

      <p className="mt-4 text-center text-xs text-slate-500">
        Showing {latestBalls.length} of{" "}
        {filteredBalls.length} matching deliveries
      </p>

    </Card>
  );
}
