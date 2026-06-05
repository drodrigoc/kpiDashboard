function ProjectStatusPill({ status }) {
  const s = (status || "").toLowerCase();

  let cls = "bg-slate-50 text-slate-600 border-slate-200";
  let icon = "•";
  let text = status;

  if (s === "en ejecución" || s === "en ejecucion") {
    cls = "bg-blue-50 text-blue-700 border-blue-200";
    icon = "⏵";
    text = "En ejecución";
  } else if (s === "finalizado") {
    cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
    icon = "✓";
    text = "Finalizado";
  } else if (s === "planificado") {
    cls = "bg-indigo-50 text-indigo-700 border-indigo-200";
    icon = "▦";
    text = "Planificado";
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

function UnitBadge({ unit }) {
  const u = (unit || "").toLowerCase();

  const config = {
    direccion: { icon: "🏛️", cls: "bg-slate-50 text-slate-700 border-slate-200" },
    di: { icon: "🔬", cls: "bg-blue-50 text-blue-700 border-blue-100" },
    cidi: { icon: "💡", cls: "bg-violet-50 text-violet-700 border-violet-100" },
    citam: { icon: "⚙️", cls: "bg-emerald-50 text-emerald-700 border-emerald-100" },
  };

  const c = config[u] || {
    icon: "🏷️",
    cls: "bg-slate-50 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-extrabold ${c.cls}`}
    >
      <span>{c.icon}</span>
      {unit}
    </span>
  );
}

/* =========================
   COMPONENTE PRINCIPAL
   ========================= */

export default function ProjectsTable({
  rows = [],
  columns = {
    proyecto: "Proyecto",
    investigador: "Investigador",
    estado: "Estado",
    presupuesto: "Presupuesto gastado",
  },
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      {/* Header */}
      <div className="hidden md:grid grid-cols-12 bg-slate-50 px-5 py-3 text-[11px] font-extrabold tracking-widest text-slate-500 uppercase">
        <div className="col-span-5">{columns.proyecto}</div>
        <div className="col-span-3">{columns.investigador}</div>
        <div className="col-span-2">{columns.estado}</div>
        <div className="col-span-2 text-right">{columns.presupuesto}</div>
      </div>

      {/* Body */}
      <div className="divide-y divide-slate-100 bg-white">
        {rows.map((r, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-12 px-5 py-5 items-start md:items-center gap-3 md:gap-0"
          >
            {/* Proyecto */}
            <div className="md:col-span-5">
              <div className="text-sm font-extrabold text-slate-900">
                {r.proyecto}
              </div>
              <div className="mt-2">
                <UnitBadge unit={r.unidad} />
              </div>
            </div>

            {/* Investigador */}
            <div className="md:col-span-3">
              <div className="text-sm font-semibold text-slate-700">
                {r.investigador}
              </div>
            </div>

            {/* Estado */}
            <div className="md:col-span-2">
              <ProjectStatusPill status={r.estado} />
            </div>

            {/* Presupuesto */}
            <div className="md:col-span-2 md:text-right">
              <div className="text-sm font-extrabold text-slate-900">
                {r.presupuestoGastado}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}