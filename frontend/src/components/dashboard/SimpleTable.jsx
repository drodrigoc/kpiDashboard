export default function SimpleTable({ title, columns = [], rows = [], rightLink }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-base font-extrabold text-slate-900">{title}</div>

        {rightLink && (
          <button
            onClick={rightLink.onClick}
            className="text-xs font-extrabold text-blue-600 hover:text-blue-700"
          >
            {rightLink.label}
          </button>
        )}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
        <div
          className="grid gap-0 bg-slate-50 px-5 py-3 text-[11px] font-extrabold tracking-widest text-slate-500 uppercase"
          style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
        >
          {columns.map((c) => (
            <div key={c}>{c}</div>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {rows.map((r, idx) => (
            <div
              key={idx}
              className="grid items-center px-5 py-4 text-sm"
              style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
            >
              {r.map((cell, i) => (
                <div key={i} className={i === 0 ? "font-semibold text-slate-900" : "font-semibold text-blue-700"}>
                  {cell}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}