import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Donut from "../../../components/dashboard/Donut.jsx";
import GroupedBars from "../../../components/dashboard/GroupedBars.jsx";

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

const emptyData = {
  investigacion: {
    overview: {
      kpis: {
        proyectos_totales: 0,
        ejecucion_presupuestaria_pct: 0,
        publicaciones_2026: 0,
        convenios_activos: 0,
      },
      ejecucion_mensual_consolidada: [],
      distribucion_por_unidad: {
        total: 0,
        segments: [],
      },
    },
  },
};

export default function OverviewInvestigacion() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/investigacion`);

        if (!res.ok) {
          throw new Error("No se pudieron cargar los datos de investigación.");
        }

        const result = await res.json();

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Ocurrió un error al cargar los datos.");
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

  const overview = data?.investigacion?.overview ?? emptyData.investigacion.overview;
  const kpis = overview?.kpis ?? {};
  const ejecucionMensualList = Array.isArray(overview?.ejecucion_mensual_consolidada)
    ? overview.ejecucion_mensual_consolidada
    : [];

  const segmentosDonut = Array.isArray(overview?.distribucion_por_unidad?.segments)
    ? overview.distribucion_por_unidad.segments
    : [];

  const sumaSegmentos = useMemo(() => {
    return segmentosDonut.reduce((acc, item) => acc + toNumber(item?.value), 0);
  }, [segmentosDonut]);

  const totalDonut = toNumber(overview?.distribucion_por_unidad?.total, sumaSegmentos);

  if (loading) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600 font-semibold">Cargando datos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl bg-white border border-red-200 p-6 shadow-sm">
        <p className="text-red-700 font-semibold">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🔬"
          title="Proyectos totales"
          subtitle="En ejecución + formulación"
          value={toNumber(kpis.proyectos_totales)}
        />
        <CardKpi
          icon="💰"
          title="Ejecución presup."
          subtitle="Institucional DI/CIDI/CITAM"
          value={`${toNumber(kpis.ejecucion_presupuestaria_pct)}%`}
        />
        <CardKpi
          icon="📚"
          title="Publicaciones 2026"
          subtitle="Artículos + ponencias"
          value={toNumber(kpis.publicaciones_2026)}
        />
        <CardKpi
          icon="🤝"
          title="Convenios activos"
          subtitle="Vinculación vigente"
          value={toNumber(kpis.convenios_activos)}
        />
      </div>

      {/* Paneles */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Barras agrupadas */}
        <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Ejecución mensual consolidada
          </div>
          <div className="text-sm text-slate-500">
            Presupuesto Institucional DI/CIDI/CITAM
          </div>

          <div className="mt-6">
            <GroupedBars data={ejecucionMensualList} />
          </div>
        </div>

        {/* Donut */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Distribución por unidad
          </div>
          <div className="text-sm text-slate-500">Carga de proyectos actual</div>

          <div className="mt-6">
            <Donut total={totalDonut || sumaSegmentos} segments={segmentosDonut} />
          </div>

          <div className="mt-8 space-y-3">
            {segmentosDonut.map((segment, index) => {
              const value = toNumber(segment?.value);
              const pct = sumaSegmentos > 0 ? ((value / sumaSegmentos) * 100).toFixed(1) : "0.0";

              return (
                <div key={`${segment?.label || "segmento"}-${index}`} className="flex text-sm">
                  <span className="basis-1/3 text-slate-500">{segment?.label || "-"}</span>
                  <span className="basis-1/3 font-extrabold text-center" style={{ color: segment?.color || "#2563eb" }}>
                    {value}
                  </span>
                  <span className="basis-1/3 font-extrabold text-right" style={{ color: segment?.color || "#2563eb" }}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}