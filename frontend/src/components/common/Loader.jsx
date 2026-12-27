import { LoaderCircle } from "lucide-react";

export default function Loader({
  message = "Loading...",
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 py-12"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-emerald-400"
        aria-hidden="true"
      />

      <p className="text-sm text-slate-400">
        {message}
      </p>
    </div>
  );
}
