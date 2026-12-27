import dayjs from "dayjs";

export default function ChatMessage({
  message,
  currentUserId,
}) {
  const isOwnMessage =
    message.user_id === currentUserId;

  return (
    <div
      className={`flex items-start gap-2 ${
        isOwnMessage
          ? "justify-end"
          : "justify-start"
      }`}
    >

      {!isOwnMessage && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-slate-300">

          {message.name
            ?.charAt(0)
            .toUpperCase() || "?"}

        </div>
      )}

      <div className="min-w-0 max-w-[85%]">

        <div className={`mb-1 flex flex-wrap items-center gap-2 ${
          isOwnMessage ? "justify-end" : ""
        }`}>

          <span className={`break-all text-xs font-medium ${
            isOwnMessage
              ? "text-emerald-400"
              : "text-slate-400"
          }`}>

            {isOwnMessage
              ? "You"
              : message.name}

          </span>

          <time
            dateTime={message.created_at}
            className="text-[10px] text-slate-500"
          >
            {dayjs(message.created_at).format(
              "HH:mm"
            )}
          </time>

        </div>

        <div className={`rounded-xl px-3 py-2.5 ${
          isOwnMessage
            ? "rounded-tr-sm border border-emerald-500/20 bg-emerald-500/10"
            : "rounded-tl-sm bg-slate-800"
        }`}>

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">
            {message.text}
          </p>

        </div>

      </div>

    </div>
  );
}
