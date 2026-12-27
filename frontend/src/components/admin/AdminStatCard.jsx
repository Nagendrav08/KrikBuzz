
export default function AdminStatCard({
  icon: Icon,
  label,
  value,
  description,
  valueClass = "text-white",
}) {
  return (
    <article className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5">

      <div className="mb-4 flex items-center justify-between">

        <span className="text-sm font-medium text-slate-400">
          {label}
        </span>

        <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
          <Icon size={20} aria-hidden="true" />
        </div>

      </div>

      <p className={`break-words text-2xl font-bold ${valueClass}`}>
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}

    </article>
  );
}
