
import {
  Play,
  LoaderCircle,
  Settings2,
  Info,
} from "lucide-react";

export default function SimulatorControls({
  onSimulate,
  isSimulating,
  disabled,
  lastDelivery,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">

      <div className="border-b border-slate-800 p-5">

        <h2 className="flex items-center gap-2 font-semibold">
          <Settings2
            size={19}
            className="text-emerald-400"
          />
          Simulator Controls
        </h2>

      </div>

      <div className="space-y-5 p-5">

        <p className="text-sm leading-relaxed text-slate-400">
          Generate an additional delivery for the active
          cricket match. The delivery will be stored and
          broadcast to connected fans.
        </p>

        <button
          type="button"
          onClick={onSimulate}
          disabled={disabled || isSimulating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {isSimulating ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Generating delivery...
            </>
          ) : (
            <>
              <Play size={18} />
              Generate Next Ball
            </>
          )}

        </button>

        {lastDelivery && (
          <div
            role="status"
            className="space-y-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4"
          >

            <p className="text-xs font-semibold uppercase text-emerald-400">
              Last manual delivery
            </p>

            <p className="text-sm font-medium">
              {lastDelivery.bowler} to {lastDelivery.batter}
            </p>

            <p className="text-sm text-slate-400">
              {lastDelivery.is_wicket
                ? "Wicket"
                : `${lastDelivery.runs} runs`}

              {lastDelivery.extras > 0 &&
                ` + ${lastDelivery.extras} extras`}
            </p>

            <p className="text-xs text-slate-500">
              Sequence #{lastDelivery.seq}
            </p>

          </div>
        )}

        <div className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-950/50 p-3">

          <Info
            size={18}
            className="mt-0.5 shrink-0 text-blue-400"
          />

          <p className="text-xs leading-relaxed text-slate-400">
            Manual simulation does not pause or replace
            the automatic background simulator.
            Only administrators can generate deliveries
            using this control.
          </p>

        </div>

      </div>

    </section>
  );
}
