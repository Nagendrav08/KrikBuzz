import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export default function ErrorMessage({
  message = "Something went wrong.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center"
    >

      <AlertCircle
        size={30}
        className="mx-auto mb-3 text-red-400"
      />

      <p className="text-sm text-red-300">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mx-auto mt-4 flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      )}

    </div>
  );
}
