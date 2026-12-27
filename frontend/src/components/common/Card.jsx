export default function Card({
  title,
  icon: Icon,
  action,
  children,
  className = "",
}) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-slate-800 bg-slate-900 ${className}`}
    >

      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-4 sm:px-5">

          <h2 className="flex items-center gap-2 font-semibold">

            {Icon && (
              <Icon
                size={19}
                className="text-emerald-400"
                aria-hidden="true"
              />
            )}

            {title}
          </h2>

          {action}

        </div>
      )}

      <div className="p-4 sm:p-5">
        {children}
      </div>

    </section>
  );
}
