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

export default function ServicioSocial() {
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
  
  const d = dashboardData?.estudiantes_graduados?.servicio_social;

  const kpis = d?.kpis ?? {};
  const resumen = d?.resumen ?? {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Servicio Social Estudiantil
        </h2>
        <p className="mt-1 text-slate-500">
          Monitoreo de indicadores clave
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CardKpi
          icon="🧑‍🤝‍🧑"
          title="Aptos para SSE"
          value={fmtNumber(kpis.aptos_sse_count)}
          subtitle="Cumplen requisitos (50% carrera)"
        />

        <CardKpi
          icon="🎯"
          title="Finalizados"
          value={fmtNumber(kpis.finalizados_count)}
          subtitle="Ciclo actual"
          delta={kpis.finalizados_delta ?? undefined}
          deltaType={kpis.finalizados_deltaType ?? "up"}
        />

        <CardKpi
          icon="📍"
          title="Servicio ambiental"
          value={fmtNumber(kpis.servicio_ambiental_count)}
          subtitle="Proyectos ecológicos"
        />
      </div>

      {/* Resumen */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">

          <div>
            <div className="text-4xl font-extrabold text-emerald-500">
              {fmtPct(resumen.inscritos_pct)}
            </div>
            <div className="mt-2 text-[11px] font-extrabold tracking-widest uppercase text-slate-400">
              Inscritos
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {fmtNumber(resumen.inscritos_count)+ " estudiantes"}
            </div>
          </div>

          <div>
            <div className="text-4xl font-extrabold text-blue-500">
              {fmtPct(resumen.en_proceso_pct)}
            </div>
            <div className="mt-2 text-[11px] font-extrabold tracking-widest uppercase text-slate-400">
              En proceso
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {fmtNumber(resumen.en_proceso_count)+ " estudiantes"}
            </div>
          </div>

          <div>
            <div className="text-4xl font-extrabold text-emerald-500">
              {fmtPct(resumen.finalizados_pct)}
            </div>
            <div className="mt-2 text-[11px] font-extrabold tracking-widest uppercase text-slate-400">
              Finalizados
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {fmtNumber(resumen.finalizados_count)+ " estudiantes"}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}