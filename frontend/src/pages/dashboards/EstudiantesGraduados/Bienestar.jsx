import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";


function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtPct(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v}%`;
}

function Panel({ title, rightSlot, children }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-5">
        <div className="text-lg font-extrabold text-slate-900">{title}</div>
        {rightSlot ?? null}
      </div>
      <div className="px-6 pb-6">{children}</div>
    </div>
  );
}

function pillFromTone(tone) {
  switch (tone) {
    case "good":
    case "emerald":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "info":
    case "blue":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "warning":
    case "amber":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "danger":
    case "red":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

export default function Bienestar() {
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
  
  const d = dashboardData?.estudiantes_graduados?.bienestar;

  const meta = d?.meta ?? {};
  const kpis = d?.kpis ?? {};
  const clubes =
    d?.clubes?.items && Array.isArray(d.clubes.items) ? d.clubes.items : [];

  const headerTitle = meta.title ?? "Bienestar Universitario";
  const headerSubtitle = meta.subtitle ?? "Actividades extracurriculares y participación";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">{headerTitle}</h2>
        <p className="mt-1 text-slate-500">{headerSubtitle}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🧩"
          title="Participación en clubes"
          value={fmtNumber(kpis.participacion_clubes_count)}
        />
        <CardKpi
          icon="📉"
          title="Deserción en clubes"
          value={fmtPct(kpis.desercion_clubes_pct)}
          subtitle="Promedio general"
        />
        <CardKpi
          icon="🎉"
          title="Eventos realizados"
          value={fmtNumber(kpis.eventos_realizados_count)}
          subtitle="Actividades del ciclo"
        />
        <CardKpi
          icon="👥"
          title="Participantes en eventos"
          value={fmtNumber(kpis.participantes_eventos_count)}
          subtitle="Asistencia acumulada"
        />
      </div>

      {/* Clubes (tabla dinámica) */}
      <Panel
        title={"Clubes y participación"}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] uppercase tracking-widest text-slate-400 border-t border-b border-slate-100">
                <th className="py-4 pr-4">Club</th>
                <th className="py-4 pr-4">Inscritos</th>
                <th className="py-4 pr-4">Deserción</th>
                <th className="py-4 pr-4">Estado</th>
              </tr>
            </thead>

            <tbody>
              {clubes.map((row, idx) => (
                <tr
                  key={row.key ?? idx}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-5 pr-4">
                    <div className="font-extrabold text-slate-900">
                      {row.name ?? row.club ?? "Sin nombre"}
                    </div>
                    {row.note ? (
                      <div className="text-xs text-slate-500 mt-1">{row.note}</div>
                    ) : null}
                  </td>

                  <td className="py-5 pr-4">
                    <div className="text-slate-700 font-semibold">
                      {fmtNumber(row.inscritos)}
                    </div>
                  </td>

                  <td className="py-5 pr-4">
                    <div className="text-slate-700 font-semibold">
                      {fmtPct(row.desercion_pct)}
                    </div>
                  </td>

                  <td className="py-5 pr-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1 text-xs font-extrabold ${pillFromTone(
                        row.tone
                      )}`}
                    >
                      {row.status ?? "Activo"}
                    </span>
                  </td>
                </tr>
              ))}

              {!clubes.length && (
                <tr>
                  <td colSpan={4} className="py-8 text-sm text-slate-500">
                    No hay datos de clubes cargados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="h-6" />
    </div>
  );
}