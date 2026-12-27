import { useParams } from "react-router-dom";
import { useMatchData } from "../../hooks/useMatchData";

import LiveScoreboard from "../../components/scoreboard/LiveScoreboard";

import ConnectionStatus from "../../components/common/ConnectionStatus";

import Loader from "../../components/common/Loader";

import ErrorMessage from "../../components/common/ErrorMessage";

import BallFeed from "../../components/commentary/BallFeed";

import { Target, Trophy, MessagesSquare, Sparkles } from "lucide-react";

import Card from "../../components/common/Card";
import EmptyState from "../../components/common/EmptyState";

export default function MatchPage() {
  const { matchId } = useParams();

  const { match, balls, loading, error, status, retry } = useMatchData(matchId);

  if (loading) {
    return <Loader message="Connecting to the live match..." />;
  }

  if (error || !match) {
    return (
      <ErrorMessage message={error || "Match not found."} onRetry={retry} />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />

            <span className="text-xs font-semibold tracking-wider text-emerald-400">
              LIVE SIMULATION
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Live Match Centre
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Real-time cricket, predictions and AI insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ConnectionStatus status={status} />

          <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400">
            Match ID: {matchId}
          </span>
        </div>
      </div>

      <LiveScoreboard match={match} balls={balls} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <BallFeed balls={balls} innings={match.innings} status={status} />

          <Card title="Fan Chat" icon={MessagesSquare}>
            <EmptyState
              title="Join the conversation"
              message="Connect with other cricket fans."
            />
          </Card>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <Card title="Predict & Earn Points" icon={Target}>
            <EmptyState
              title="Next over prediction"
              message="Predict the runs scored in the next over."
            />
          </Card>

          <Card title="Leaderboard" icon={Trophy}>
            <EmptyState
              title="Fan rankings"
              message="Prediction points will appear here."
            />
          </Card>

          <Card title="Ask the Match" icon={Sparkles}>
            <EmptyState
              title="AI Cricket Assistant"
              message="Ask questions about the current match."
            />
          </Card>
        </aside>
      </div>
    </div>
  );
}
