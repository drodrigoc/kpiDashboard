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

function DisciplineBar({ label, value, max = 120 }) {
  const safeMax = max > 0 ? max : 1;
  const pct = (value / safeMax) * 100;

  return (
    <div>
      <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
        <span>{label}</span>
        <span>{fmtNumber(value)}</span>
      </div>

      <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Deportes() {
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
          throw new Error("No se pudo cargar la información de deportes.");
        }

        const json = await res.json();
        setDashboardData(json);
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
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const d = dashboardData?.estudiantes_graduados?.deportes ?? {};
  const kpis = d?.kpis ?? {};
  const disciplinas = Array.isArray(d?.disciplinas?.items) ? d.disciplinas.items : [];
  const logros = Array.isArray(d?.logros?.items) ? d.logros.items : [];
  const ciclo = d?.logros?.ciclo ?? "";

  const maxValue =
    disciplinas.length > 0
      ? Math.max(...disciplinas.map((item) => Number(item.count) || 0))
      : 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">Deportes</h2>
        <p className="mt-1 text-slate-500">Monitoreo de indicadores clave</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🏆"
          title="Disciplinas"
          value={fmtNumber(kpis.disciplinas_activas_count)}
          subtitle="Activas este ciclo"
        />
        <CardKpi
          icon="👥"
          title="Atletas selección"
          value={fmtNumber(kpis.atletas_seleccion_count)}
          subtitle="Representantes institucionales"
        />
        <CardKpi
          icon="📈"
          title="Uso gimnasio"
          value={fmtPct(kpis.uso_gimnasio_pct)}
          subtitle="Promedio mensual"
        />
        <CardKpi
          icon="🎯"
          title="Torneos"
          value={fmtNumber(kpis.torneos_count)}
          subtitle="Internos y Externos"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-base font-extrabold text-slate-900">
            Disciplinas (Por Estudiantes)
          </div>

          <div className="mt-6 space-y-6">
            {disciplinas.map((item, index) => (
              <DisciplineBar
                key={item.label ?? index}
                label={item.label ?? "Disciplina"}
                value={Number(item.count) || 0}
                max={maxValue}
              />
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="h-20 w-20 rounded-full bg-amber-100 grid place-items-center text-4xl text-amber-500">
            🏆
          </div>

          <div className="mt-6 text-lg font-extrabold text-slate-900">
            Logros Destacados
          </div>

          <div className="mt-1 text-sm text-slate-500">
            {ciclo || "Sin ciclo registrado"}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {logros.length > 0 ? (
              logros.map((item, index) => (
                <span
                  key={index}
                  className={`px-4 py-2 rounded-full text-xs font-bold ${
                    index === 0
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item.label}
                </span>
              ))
            ) : (
              <span className="px-4 py-2 rounded-full bg-slate-100 text-slate-500 text-xs font-bold">
                Sin logros registrados
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}