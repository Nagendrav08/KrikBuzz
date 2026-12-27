import { Inbox } from "lucide-react";

export default function EmptyState({
  title = "Nothing to show yet",
  message = "New information will appear here.",
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">

      <div className="mb-4 rounded-full bg-slate-800 p-4">
        <Inbox
          size={26}
          className="text-slate-400"
        />
      </div>

      <h3 className="font-medium text-slate-200">
        {title}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {message}
      </p>

    </div>
  );
}
