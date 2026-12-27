import { Wifi, WifiOff, LoaderCircle } from "lucide-react";

export default function ConnectionStatus({
  status,
}) {
  const connected = status === "connected";

  const reconnecting =
    status === "reconnecting";

  const Icon = connected
    ? Wifi
    : reconnecting
      ? WifiOff
      : LoaderCircle;

  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
        connected
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-amber-500/20 bg-amber-500/10 text-amber-400"
      }`}
    >
      <Icon
        size={14}
        className={
          status === "connecting"
            ? "animate-spin"
            : ""
        }
      />

      {connected
        ? "Live connection"
        : reconnecting
          ? "Reconnecting..."
          : "Connecting..."}

    </div>
  );
}
