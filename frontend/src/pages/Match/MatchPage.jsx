import { useParams } from "react-router-dom";
import { useMatchData } from "../../hooks/useMatchData";
import { useAuth } from "../../hooks/useAuth";

import LiveScoreboard from "../../components/scoreboard/LiveScoreboard";
import ConnectionStatus from "../../components/common/ConnectionStatus";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import BallFeed from "../../components/commentary/BallFeed";
import PredictionPanel from "../../components/predictions/PredictionPanel";
import PredictionResult from "../../components/predictions/PredictionResult";
import Leaderboard from "../../components/leaderboard/LeaderBoard";
import ChatWindow from "../../components/chat/ChatWindow";
import AskMatch from "../../components/ask-match/AskMatch";

export default function MatchPage() {
  const { matchId } = useParams();
  const { user } = useAuth();

  const {
    match,
    balls,
    messages,
    leaderboard,
    predictionResult,
    refreshSecondaryData,
    addMessage,
    loading,
    error,
    status,
    retry,
  } = useMatchData(matchId);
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

          <ChatWindow
            matchId={matchId}
            messages={messages}
            status={status}
            onMessageSent={addMessage}
          />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <PredictionPanel match={match} balls={balls} status={status} />

          <PredictionResult result={predictionResult} />

          <Leaderboard
            leaderboard={leaderboard}
            status={status}
            onRefresh={refreshSecondaryData}
          />

          <AskMatch
                key={`${matchId}:${user?.id ?? "guest"}`}
                matchId={matchId}
          />
        </aside>
      </div>
    </div>
  );
}
