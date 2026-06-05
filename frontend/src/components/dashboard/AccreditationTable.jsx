function StatusPill({ status }) {
  const s = (status || "").toLowerCase();

  let cls = "bg-slate-50 text-slate-600 border-slate-200";
  let icon = "•";
  let text = status;

  if (s === "cumple") {
    cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
    icon = "✓";
    text = "Cumple";
  } else if (s === "en proceso") {
    cls = "bg-amber-50 text-amber-700 border-amber-200";
    icon = "△";
    text = "En Proceso";
  } else if (s === "no cumple") {
    cls = "bg-rose-50 text-rose-700 border-rose-200";
    icon = "⨯";
    text = "No Cumple";
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-extrabold ${cls}`}
    >
      <span>{icon}</span>
      {text}
    </span>
  );
}

function AssocBadge({ type }) {
  const t = (type || "").toLowerCase();

  const config = {
    proy: {
      icon: "🌱",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
    prod: {
      icon: "📄",
      cls: "bg-blue-50 text-blue-700 border-blue-100",
    },
    conv: {
      icon: "🔗",
      cls: "bg-violet-50 text-violet-700 border-violet-100",
    },
  };

  const c = config[t] || {
    icon: "•",
    cls: "bg-slate-50 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-extrabold ${c.cls}`}
    >
      <span>{c.icon}</span>
      {type}
    </span>
  );
}

export default function AccreditationTable({
  rows = [],
  columns = {
    dimension: "Dimensión / Criterio",
    indicador: "Indicador",
    asociacion: "Asociación (Proyecto/Prod/Conv)",
    estado: "Estado",
  },
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      {/* Header */}
      <div className="hidden md:grid grid-cols-12 bg-slate-50 px-5 py-3 text-[11px] font-extrabold tracking-widest text-slate-500 uppercase">
        <div className="col-span-3">{columns.dimension}</div>
        <div className="col-span-4">{columns.indicador}</div>
        <div className="col-span-4">{columns.asociacion}</div>
        <div className="col-span-1 text-right">{columns.estado}</div>
      </div>

      {/* Body */}
      <div className="divide-y divide-slate-100">
        {rows.map((r, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-12 px-5 py-5 items-start md:items-center gap-3 md:gap-0"
          >
            {/* Dimensión */}
            <div className="md:col-span-3">
              <div className="text-xs text-slate-500">{r.dimension}</div>
              <div className="mt-1 text-sm font-extrabold text-slate-900">
                {r.criterio}
              </div>
            </div>

            {/* Indicador */}
            <div className="md:col-span-4">
              <div className="text-sm font-semibold text-slate-700">
                {r.indicador}
              </div>
            </div>

            {/* Asociación */}
            <div className="md:col-span-4 flex flex-wrap items-center gap-2">
              <AssocBadge type={r.asocType} />
              <span className="text-sm font-semibold text-slate-700">
                {r.asociacion}
              </span>
            </div>

            {/* Estado */}
            <div className="md:col-span-1 md:text-right">
              <StatusPill status={r.estado} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}