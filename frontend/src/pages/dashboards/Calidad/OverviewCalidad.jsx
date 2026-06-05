import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function CalidadBars({ data = [] }) {
  if (!data.length) return null;

  const ordered = [...data];
  const maxValue = Math.max(...ordered.map((d) => Number(d.value) || 0), 1);

  return (
    <div className="mt-8">
      <div className="flex items-end gap-6 h-48">
        {ordered.map((item, index) => {
          const value = Number(item.value) || 0;
          const pct = (value / maxValue) * 100;

          return (
            <div key={`${item.label}-${index}`} className="flex-1 flex flex-col items-center">
              <div className="mb-3 text-sm font-extrabold text-slate-700">
                {value}
              </div>

              <div className="w-full h-40 rounded-2xl bg-slate-100 flex items-end overflow-hidden">
                <div
                  className="w-full rounded-2xl bg-blue-500 transition-all duration-500"
                  style={{ height: `${Math.max(6, pct)}%` }}
                />
              </div>

              <div className="mt-3 text-xs font-bold text-indigo-700 text-center">
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const emptyData = {
  calidad: {
    overview: {
      kpis: {
        cumplimiento_global_pct: 0,
        ejecucion_presupuestaria_pct: 0,
        docentes_cualificados_pct: 0,
        satisfaccion_empleadores_pct: 0,
        auditoria_financiera_pct: 0,
      },
      estados_objetivos_estrategicos: [],
    },
  },
};

export default function OverviewCalidad() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/calidad`);
        if (!res.ok) {
          throw new Error("No se pudo cargar la información de calidad.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Error al cargar los datos.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const d = data?.calidad?.overview ?? {};
  const kpis = d?.kpis ?? {};
  const cumplimiento = d?.estados_objetivos_estrategicos ?? [];

  if (loading) {
    return <div className="text-slate-600 font-semibold">Cargando datos...</div>;
  }

  if (error) {
    return <div className="text-red-600 font-semibold">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6">
        <CardKpi
          icon="🏛️"
          title="Cumplimiento Global"
          value={`${kpis.cumplimiento_global_pct ?? 0}%`}
          subtitle="Global"
          tone="blue"
        />
        <CardKpi
          icon="💵"
          title="Ejecución Presupuestaria"
          value={`${kpis.ejecucion_presupuestaria_pct ?? 0}%`}
          tone="blue"
        />
        <CardKpi
          icon="🎓"
          title="Docentes Cualificados"
          value={`${kpis.docentes_cualificados_pct ?? 0}%`}
          tone="blue"
        />
        <CardKpi
          icon="💼"
          title="Satisfacción Empleadores"
          value={`${kpis.satisfaccion_empleadores_pct ?? 0}%`}
          tone="blue"
        />
        <CardKpi
          icon="🎖"
          title="Auditoría Financiera"
          value={`${kpis.auditoria_financiera_pct ?? 0}%`}
          tone="blue"
        />
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-base font-extrabold text-slate-900">
          Estados de Objetivos Estratégicos
        </div>

        <CalidadBars data={cumplimiento} />
      </div>
    </div>
  );
}