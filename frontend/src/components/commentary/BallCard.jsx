import { Sparkles, Clock } from "lucide-react";
import dayjs from "dayjs";

import BallIndicator from "../scoreboard/BallIndicator";

import {
  getBallDescription,
} from "../../utils/formatBall";

export default function BallCard({ ball }) {
  const hasCommentary = Boolean(ball.commentary);

  const highlight = ball.is_wicket
    ? "border-red-500/30 bg-red-500/5"
    : ball.runs === 6
      ? "border-emerald-500/30 bg-emerald-500/5"
      : ball.runs === 4
        ? "border-blue-500/30 bg-blue-500/5"
        : "border-slate-800 bg-slate-950/50";

  return (
    <article
      className={`rounded-xl border p-3 sm:p-4 ${highlight}`}
    >
      <div className="flex items-start gap-3">

        <div className="flex shrink-0 flex-col items-center gap-2">

          <BallIndicator
            ball={ball}
            large={true}
          />

          <span className="text-xs font-medium text-slate-400">
            {ball.over}.{ball.ball_number}
          </span>

        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <h3 className="break-words text-sm font-semibold">
              {ball.bowler} to {ball.batter}
            </h3>

            <span className="text-xs text-slate-500">
              {dayjs(ball.created_at).format("HH:mm:ss")}
            </span>

          </div>

          <p className="mt-2 break-words text-sm leading-relaxed text-slate-300">
            {ball.commentary || getBallDescription(ball)}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

            {hasCommentary ? (
              <span className="flex items-center gap-1 text-xs text-violet-400">
                <Sparkles size={13} />
                AI commentary
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Clock size={13} />
                AI commentary pending
              </span>
            )}

            <span className="font-mono text-xs text-slate-500">
              #{ball.seq}
            </span>

          </div>

        </div>

      </div>
    </article>
  );
}
