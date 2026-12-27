import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  MessagesSquare,
  ShieldCheck,
  Send,
  Lock,
  LoaderCircle,
  ArrowDown,
} from "lucide-react";

import Card from "../common/Card";
import EmptyState from "../common/EmptyState";
import ChatMessage from "./ChatMessage";

import { useAuth } from "../../hooks/useAuth";

import {
  chatService,
} from "../../services/chatService";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

const MAX_LENGTH = 500;

export default function ChatWindow({
  matchId,
  messages = [],
  status,
  onMessageSent,
}) {
  const {
    user,
    isAuthenticated,
    isAdmin,
  } = useAuth();

  const [text, setText] = useState("");

  const [sending, setSending] =
    useState(false);

  const [error, setError] = useState("");

  const [nearBottom, setNearBottom] =
    useState(true);

  const containerRef = useRef(null);
  const nearBottomRef = useRef(true);
  const sendingRef = useRef(false);

  const connected = status === "connected";

  const canSend =
    isAuthenticated &&
    !isAdmin &&
    connected;

  function scrollToBottom() {
    const container = containerRef.current;

    if (container) {
      container.scrollTop =
        container.scrollHeight;
    }

    nearBottomRef.current = true;
    setNearBottom(true);
  }

  function handleScroll() {
    const container = containerRef.current;

    if (!container) return;

    const distance =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    const isNearBottom = distance < 80;

    nearBottomRef.current = isNearBottom;

    setNearBottom(isNearBottom);
  }

  useEffect(() => {
    if (nearBottomRef.current) {
      scrollToBottom();
    }
  }, [messages]);

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanText = text.trim();

    if (
      !cleanText ||
      cleanText.length > MAX_LENGTH ||
      sendingRef.current ||
      !canSend
    ) {
      return;
    }

    sendingRef.current = true;

    setSending(true);
    setError("");

    try {
      const message =
        await chatService.sendMessage(
          matchId,
          cleanText
        );

      onMessageSent?.(message);

      setText("");

      scrollToBottom();

    } catch (err) {
      const code = err.response?.status;

      if (code === 422) {
        setError(
          "Message rejected. Please keep the conversation respectful."
        );

      } else if (code === 429) {
        setError(
          "Too many messages. Please wait a few seconds before sending again."
        );

      } else if (code === 503) {
        setError(
          "Chat moderation is temporarily unavailable. Please try again shortly."
        );

      } else {
        setError(getErrorMessage(err));
      }

    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <Card
      title="Fan Chat"
      icon={MessagesSquare}
      action={
        <span className={`text-xs font-semibold ${
          connected
            ? "text-emerald-400"
            : "text-amber-400"
        }`}>

          {connected ? "● LIVE" : "OFFLINE"}

        </span>
      }
    >

      <div className="mb-4 flex items-center gap-2 rounded-lg border border-violet-500/10 bg-violet-500/5 p-3">

        <ShieldCheck
          size={17}
          className="shrink-0 text-violet-400"
        />

        <p className="text-xs text-violet-300">
          AI-moderated cricket community
        </p>

      </div>

      <div className="relative">

        <div
          ref={containerRef}
          onScroll={handleScroll}
          role="log"
          aria-label="Fan chat messages"
          aria-live="polite"
          tabIndex={0}
          className="h-[360px] space-y-4 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/50 p-3"
        >

          {messages.length === 0 ? (

            <EmptyState
              title="No messages yet"
              message="Be the first to start the conversation."
            />

          ) : (

            messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                currentUserId={user?.id}
              />
            ))

          )}

        </div>

        {!nearBottom && (
          <button
            type="button"
            onClick={scrollToBottom}
            className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-2 text-xs shadow-lg"
          >
            <ArrowDown size={14} />
            Latest messages
          </button>
        )}

      </div>

      {!isAuthenticated ? (

        <Link
          to="/login"
          className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold hover:bg-emerald-500"
        >
          <Lock size={16} />
          Sign in to join the conversation
        </Link>

      ) : isAdmin ? (

        <p className="mt-4 text-center text-sm text-slate-400">
          Chat participation is available to fan accounts.
        </p>

      ) : (

        <form
          onSubmit={handleSubmit}
          className="mt-4"
        >

          <div className="flex items-end gap-2">

            <textarea
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setError("");
              }}
              maxLength={MAX_LENGTH}
              rows={2}
              aria-label="Your chat message"
              placeholder={
                connected
                  ? "Share your thoughts on the match..."
                  : "Waiting for connection..."
              }
              disabled={!canSend || sending}
              className="min-w-0 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
            />

            <button
              type="submit"
              aria-label="Send message"
              disabled={
                !text.trim() ||
                sending ||
                !canSend
              }
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >

              {sending ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              ) : (
                <Send size={20} />
              )}

            </button>

          </div>

          <div className="mt-2 flex justify-between gap-2 text-xs text-slate-500">

            <span>
              5 messages per 10 seconds
            </span>

            <span>
              {text.length}/{MAX_LENGTH}
            </span>

          </div>

          {sending && (
            <p
              role="status"
              className="mt-3 text-xs text-violet-400"
            >
              AI moderation in progress...
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

        </form>

      )}

      <p className="mt-4 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-500">
        Keep it respectful. Abusive messages
        are blocked by AI moderation.
      </p>

    </Card>
  );
}
