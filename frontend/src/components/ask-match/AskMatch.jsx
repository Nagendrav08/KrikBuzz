import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  Sparkles,
  Bot,
  Send,
  Database,
  LoaderCircle,
  Trash2,
  Lock,
} from "lucide-react";

import Card from "../common/Card";

import SuggestedQuestions from "./SuggestedQuestions";

import { useAuth } from "../../hooks/useAuth";

import {
  askService,
} from "../../services/askService";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

const MAX_LENGTH = 300;

export default function AskMatch({ matchId }) {
  const { isAuthenticated } = useAuth();

  const [question, setQuestion] = useState("");

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const containerRef = useRef(null);

  const requestingRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;

    if (container) {
      container.scrollTop =
        container.scrollHeight;
    }
  }, [history, loading]);

  async function askQuestion(value) {
    const cleanQuestion = value.trim();

    if (
      !cleanQuestion ||
      cleanQuestion.length > MAX_LENGTH ||
      requestingRef.current ||
      !isAuthenticated
    ) {
      return;
    }

    requestingRef.current = true;

    setLoading(true);
    setError("");
    setQuestion("");

    const requestId = crypto.randomUUID();

    setHistory((previous) => [
      ...previous,
      {
        id: requestId,
        question: cleanQuestion,
        answer: null,
        failed: false,
      },
    ]);

    try {
      const result =
        await askService.askQuestion(
          matchId,
          cleanQuestion
        );

      setHistory((previous) =>
        previous.map((item) =>
          item.id === requestId
            ? {
                ...item,
                answer: result.answer,
              }
            : item
        )
      );

    } catch (err) {
      setError(getErrorMessage(err));

      setHistory((previous) =>
        previous.map((item) =>
          item.id === requestId
            ? {
                ...item,
                failed: true,
              }
            : item
        )
      );

      setQuestion(cleanQuestion);

    } finally {
      requestingRef.current = false;
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    askQuestion(question);
  }

  function clearHistory() {
    if (requestingRef.current) return;

    setHistory([]);
    setQuestion("");
    setError("");
  }

  return (
    <Card
      title="Ask the Match"
      icon={Sparkles}
      action={
        history.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            disabled={loading}
            aria-label="Clear AI conversation"
            title="Clear conversation"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-400 disabled:opacity-40"
          >
            <Trash2 size={16} />
          </button>
        )
      }
    >

      <div className="mb-4 rounded-xl border border-violet-500/20 bg-violet-500/5 p-3">

        <div className="flex items-center gap-2">

          <Bot
            size={22}
            className="shrink-0 text-violet-400"
          />

          <h3 className="text-sm font-semibold">
            AI Cricket Assistant
          </h3>

        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Ask questions about the match.
          Answers are based on available
          match statistics.
        </p>

      </div>

      <SuggestedQuestions
        onSelect={askQuestion}
        disabled={
          loading || !isAuthenticated
        }
      />

      {history.length > 0 && (

        <div
          ref={containerRef}
          role="log"
          aria-label="AI conversation"
          aria-live="polite"
          tabIndex={0}
          className="mt-4 max-h-[420px] space-y-4 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/50 p-3"
        >

          {history.map((item) => (

            <div
              key={item.id}
              className="space-y-3"
            >

              <div className="ml-4 rounded-xl rounded-tr-sm border border-emerald-500/20 bg-emerald-500/10 p-3">

                <p className="mb-1 text-xs font-medium text-emerald-400">
                  You
                </p>

                <p className="whitespace-pre-wrap break-words text-sm text-slate-200">
                  {item.question}
                </p>

              </div>

              <div className="mr-2 rounded-xl rounded-tl-sm border border-slate-700 bg-slate-800/70 p-3">

                <div className="mb-2 flex items-center gap-2">

                  <Sparkles
                    size={15}
                    className="text-violet-400"
                  />

                  <span className="text-xs font-semibold text-violet-400">
                    KrikBuzz AI
                  </span>

                </div>

                {item.failed ? (

                  <p className="text-xs text-red-400">
                    Unable to answer. Please try again.
                  </p>

                ) : item.answer ? (

                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">
                    {item.answer}
                  </p>

                ) : (

                  <div className="flex items-center gap-2 text-xs text-slate-400">

                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />

                    Analysing match data...

                  </div>

                )}

              </div>

            </div>

          ))}

        </div>

      )}

      {!isAuthenticated ? (

        <Link
          to="/login"
          className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold hover:bg-emerald-500"
        >
          <Lock size={15} />
          Sign in to ask questions
        </Link>

      ) : (

        <form
          onSubmit={handleSubmit}
          className="mt-4"
        >

          <div className="flex items-end gap-2">

            <textarea
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                setError("");
              }}
              rows={2}
              maxLength={MAX_LENGTH}
              disabled={loading}
              aria-label="Ask a match question"
              placeholder="Ask about the match..."
              className="min-w-0 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none disabled:opacity-50"
            />

            <button
              type="submit"
              aria-label="Submit match question"
              disabled={
                loading || !question.trim()
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >

              {loading ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Send size={18} />
              )}

            </button>

          </div>

          <p className="mt-2 text-right text-xs text-slate-500">
            {question.length}/{MAX_LENGTH}
          </p>

          {error && (
            <p
              role="alert"
              className="mt-3 break-words rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400"
            >
              {error}
            </p>
          )}

        </form>

      )}

      <div className="mt-4 flex items-start gap-2 border-t border-slate-800 pt-3">

        <Database
          size={15}
          className="mt-0.5 shrink-0 text-emerald-400"
        />

        <p className="text-xs leading-relaxed text-slate-500">
          Answers use stored match data.
          Questions outside the available
          statistics may be declined.
        </p>

      </div>

    </Card>
  );
}
