import { useEffect, useState } from "react";

import CardKpi from "../../../components/dashboard/KpiCard.jsx";


function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function Panel({ title, children }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="text-base font-extrabold text-slate-900">{title}</div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function ProgressRow({ label, value, max = 100, tone = "blue", showMax = true }) {
  const safeMax = Number(max) > 0 ? Number(max) : 100;
  const safeVal = Number.isFinite(Number(value)) ? Number(value) : 0;

  const width = Math.max(0, Math.min(100, (safeVal / safeMax) * 100));

  const bar =
    tone === "blue"
      ? "bg-blue-600"
      : tone === "indigo"
      ? "bg-indigo-500"
      : tone === "violet"
      ? "bg-violet-500"
      : tone === "emerald"
      ? "bg-emerald-500"
      : tone === "amber"
      ? "bg-amber-500"
      : tone === "red"
      ? "bg-red-500"
      : "bg-slate-600";

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-slate-900">{label}</span>
        <span className="font-extrabold text-slate-900">
          {showMax ? `${fmtNumber(safeVal)} / ${fmtNumber(safeMax)}` : fmtNumber(safeVal)}
        </span>
      </div>
      <div className="mt-2 h-3 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function pillClassFromTone(tone) {
  switch (tone) {
    case "emerald":
      return "bg-emerald-100 text-emerald-700";
    case "blue":
      return "bg-blue-100 text-blue-700";
    case "amber":
      return "bg-amber-100 text-amber-700";
    case "red":
      return "bg-red-100 text-red-700";
    case "violet":
      return "bg-violet-100 text-violet-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function TipoBecaRow({ name, count, pillTone = "blue" }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-100 p-5">
      <div className="font-bold text-slate-900">{name}</div>
      <div className={`px-4 py-2 rounded-full text-xs font-extrabold ${pillClassFromTone(pillTone)}`}>
        {fmtNumber(count)} Becados
      </div>
    </div>
  );
}

export default function Becas() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/estudiantes-graduados`);

      if (!res.ok) {
        throw new Error("No se pudo cargar la información.");
      }

      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      setError(err.message || "Error al cargar los datos.");
    } finally {
      setLoading(false);
    }
  }

  loadData();
}, []);

    if (loading) {
    return <div className="p-6">Cargando datos...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">Error al cargar los datos</div>;
  }

  const d = dashboardData?.estudiantes_graduados?.becas;

  const kpis = d?.kpis ?? {};

  const becadosPorCarreraAnio =
    d?.becados_por_carrera_anio?.items && Array.isArray(d.becados_por_carrera_anio.items)
      ? d.becados_por_carrera_anio.items
      : [];

  const tiposBeca =
    d?.tipos_beca?.items && Array.isArray(d.tipos_beca.items)
      ? d.tipos_beca.items
      : [];

  const headerTitle = "Programa de Becas";
  const headerSubtitle = "Monitoreo de indicadores clave";

  const cicloLabel = "Ciclo 01-2024";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">{headerTitle}</h2>
        <p className="mt-1 text-slate-500">{headerSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CardKpi
          icon="🎓"
          title="Total becados"
          value={fmtNumber(kpis.total_becados_count)}
          subtitle={cicloLabel}
        />
        <CardKpi
          icon="📖"
          title="Programas activos"
          value={fmtNumber(kpis.programas_activos_count)}
          subtitle="Tipos de financiamiento"
        />
        <CardKpi
          icon="🧑‍💼"
          title="Becados en servicio"
          value={fmtNumber(kpis.becados_en_servicio_social_count)}
          subtitle="Horas sociales activas"
        />
      </div>

      {/* Lower panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title={"Becados por Carrera/Año"}>
          <div className="space-y-5">
            {becadosPorCarreraAnio.map((row, idx) => (
              <ProgressRow
                key={row.key ?? idx}
                label={row.label ?? "Sin etiqueta"}
                value={row.value ?? 0}
                tone={row.tone ?? (idx % 2 === 0 ? "blue" : "indigo")}
              />
            ))}

            {!becadosPorCarreraAnio.length && (
              <div className="text-sm text-slate-500">No hay datos cargados.</div>
            )}
          </div>
        </Panel>

        <Panel title={d?.tipos_beca?.title ?? "Tipos de Becas"}>
          <div className="space-y-4">
            {tiposBeca.map((t, idx) => (
              <TipoBecaRow
                key={t.key ?? idx}
                name={t.name ?? t.label ?? "Tipo de beca"}
                count={t.count ?? 0}
                pillTone={t.pillTone ?? "blue"}
              />
            ))}

            {!tiposBeca.length && (
              <div className="text-sm text-slate-500">No hay tipos de beca cargados.</div>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}