const teams = {
  India: {
    code: "IND",
    flag: "🇮🇳",
  },

  Australia: {
    code: "AUS",
    flag: "🇦🇺",
  },
};

export default function TeamScore({
  team,
  batting,
  runs,
  wickets,
  overs,
}) {
  const details = teams[team] || {
    code: team.slice(0, 3).toUpperCase(),
    flag: "🏏",
  };

  return (
    <div className="flex min-w-0 items-center gap-3 sm:gap-4">

      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-2xl sm:h-16 sm:w-16 sm:text-4xl">
        <span aria-hidden="true">
          {details.flag}
        </span>
      </div>

      <div className="min-w-0">

        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold sm:text-lg">
            {team}
          </h3>

          {batting && (
            <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
              BATTING
            </span>
          )}
        </div>

        {batting ? (
          <>
            <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight sm:text-5xl">
              {runs}/{wickets}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {overs} overs
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-slate-400">
            Bowling
          </p>
        )}

      </div>

    </div>
  );
}
