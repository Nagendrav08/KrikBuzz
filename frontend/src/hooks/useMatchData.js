import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { matchService } from "../services/matchService";
import { chatService } from "../services/chatService";
import { predictionService } from "../services/predictionService";

import { getErrorMessage } from "../utils/getErrorMessage";
import { useMatchSocket } from "./useMatchSocket";

const MAX_BALLS = 200;
const MAX_MESSAGES = 100;

function mergeMessages(previous, incoming) {
  const messages = new Map(
    previous.map((message) => [
      message.id,
      message,
    ])
  );

  for (const message of incoming) {
    messages.set(message.id, message);
  }

  return Array.from(messages.values())
    .sort((a, b) => a.id - b.id)
    .slice(-MAX_MESSAGES);
}

function applyBall(match, ball) {
  if (!match || ball.seq <= match.last_seq) {
    return match;
  }

  if (ball.scoreboard) {
    return ball.scoreboard;
  }

  // Replayed deliveries may not contain
  // a complete scoreboard.

  const newInnings =
    ball.innings !== match.innings;

  const totalRuns =
    (newInnings ? 0 : match.total_runs) +
    ball.runs +
    ball.extras;

  const wickets =
    (newInnings ? 0 : match.wickets) +
    (ball.is_wicket ? 1 : 0);

  const legalBalls =
    (newInnings ? 0 : match.legal_balls) +
    (ball.is_legal ? 1 : 0);

  return {
    ...match,

    innings: ball.innings,

    batting_team: newInnings
      ? match.bowling_team
      : match.batting_team,

    bowling_team: newInnings
      ? match.batting_team
      : match.bowling_team,

    total_runs: totalRuns,

    wickets,

    legal_balls: legalBalls,

    overs: `${Math.floor(legalBalls / 6)}.${
      legalBalls % 6
    }`,

    run_rate: legalBalls
      ? Number(
          ((totalRuns * 6) / legalBalls).toFixed(2)
        )
      : 0,

    last_seq: ball.seq,
  };
}

export function useMatchData(matchId) {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [messages, setMessages] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [predictionResult, setPredictionResult] =
    useState(null);

  const [initialSeq, setInitialSeq] = useState(0);

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadMatch() {
      setReady(false);
      setLoading(true);
      setError("");

      setMatch(null);
      setBalls([]);
      setMessages([]);
      setLeaderboard([]);
      setPredictionResult(null);

      try {
        const matches =
          await matchService.getMatches();

        const currentMatch = matches.find(
          (item) => item.id === matchId
        );

        if (!currentMatch) {
          throw new Error("Match not found.");
        }

        const recentBalls =
          await matchService.getBalls(
            matchId,
            Math.max(
              0,
              currentMatch.last_seq - MAX_BALLS
            )
          );

        const history = recentBalls.filter(
          (ball) =>
            ball.seq <= currentMatch.last_seq
        );

        if (cancelled) return;

        setMatch(currentMatch);
        setBalls(history.slice(-MAX_BALLS));

        setInitialSeq(currentMatch.last_seq);
        setReady(true);

        const results = await Promise.allSettled([
          chatService.getMessages(matchId),

          predictionService.getLeaderboard(
            matchId
          ),
        ]);

        if (cancelled) return;

        if (results[0].status === "fulfilled") {
          setMessages((previous) =>
            mergeMessages(
              previous,
              results[0].value
            )
          );
        }

        if (results[1].status === "fulfilled") {
          setLeaderboard(results[1].value);
        }

      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMatch();

    return () => {
      cancelled = true;
    };

  }, [matchId, reloadKey]);

  const handleEvent = useCallback((event) => {
    if (event.type === "ball") {
      setBalls((previous) => {
        if (
          previous.some(
            (ball) => ball.seq === event.seq
          )
        ) {
          return previous;
        }

        return [...previous, event]
          .slice(-MAX_BALLS);
      });

      setMatch((previous) =>
        applyBall(previous, event)
      );

      if (event.leaderboard) {
        setLeaderboard(event.leaderboard);
      }

      if (event.prediction_result) {
        setPredictionResult(
          event.prediction_result
        );
      }
    }

    if (event.type === "commentary") {
      setBalls((previous) =>
        previous.map((ball) =>
          ball.seq === event.seq
            ? {
                ...ball,
                commentary: event.commentary,
              }
            : ball
        )
      );
    }

    if (event.type === "chat") {
      setMessages((previous) =>
        mergeMessages(previous, [event])
      );
    }

  }, []);

  const refreshSecondaryData = useCallback(
    async () => {
      const results = await Promise.allSettled([
        chatService.getMessages(matchId),

        predictionService.getLeaderboard(
          matchId
        ),

        matchService.getBalls(
          matchId,
          Math.max(
            0,
            (match?.last_seq || 0) - MAX_BALLS
          )
        ),
      ]);

      if (results[0].status === "fulfilled") {
        setMessages((previous) =>
          mergeMessages(
            previous,
            results[0].value
          )
        );
      }

      if (results[1].status === "fulfilled") {
        setLeaderboard(results[1].value);
      }

      if (results[2].status === "fulfilled") {
        const updated = new Map(
          results[2].value.map((ball) => [
            ball.seq,
            ball.commentary,
          ])
        );

        setBalls((previous) =>
          previous.map((ball) => ({
            ...ball,
            commentary:
              updated.get(ball.seq) ??
              ball.commentary,
          }))
        );
      }
    },
    [matchId, match?.last_seq]
  );

  const { status } = useMatchSocket({
    matchId,
    enabled: ready,
    initialSeq,
    onEvent: handleEvent,
    onReconnect: refreshSecondaryData,
  });

  return {
    match,
    balls,
    messages,
    leaderboard,
    predictionResult,
    loading,
    error,
    status,

    retry: () =>
      setReloadKey((previous) => previous + 1),

    addMessage: (message) =>
      setMessages((previous) =>
        mergeMessages(previous, [message])
      ),

    refreshSecondaryData,
  };
}
