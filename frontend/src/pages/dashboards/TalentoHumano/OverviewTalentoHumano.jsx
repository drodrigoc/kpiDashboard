import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Donut from "../../../components/dashboard/Donut.jsx";
import SummaryTable from "../../../components/dashboard/SummaryTable.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

export default function OverviewTalentoHumano() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/talento`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de talento humano.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json);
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

  const d = data?.talento_humano?.overview ?? {};
  const kpis = d?.kpis ?? {};
  const resumen = d?.resumen_dimension_3_planta_rotacion ?? [];
  const segmentos = d?.composicion_institucional?.segments ?? [];

  const totalSegmentos = useMemo(
    () => segmentos.reduce((acc, item) => acc + (Number(item.value) || 0), 0),
    [segmentos]
  );

  if (loading) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-700 font-semibold">Cargando datos...</p>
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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="👥"
          title="Total colaboradores"
          value={fmtNumber(kpis.total_colaboradores)}
        />
        <CardKpi
          icon="🧑‍🎓"
          title="Eficiencia formativa"
          value={`${Number(kpis.eficiencia_formativa_pct ?? 0)}%`}
        />
        <CardKpi
          icon="🔝"
          title="Desempeño promedio"
          value={`${Number(kpis.desempenio_promedio ?? 0)}/5`}
        />
        <CardKpi
          icon="🛡️"
          title="Acreditación"
          value={`${Number(kpis.acreditacion_pct ?? 0)}%`}
          subtitle="Indicadores cumplidos"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Estado de Indicadores Clave
          </div>

          <div className="mt-5 space-y-4">
            <SummaryTable
              title="RESUMEN DIMENSIÓN 3: PLANTA Y ROTACIÓN"
              items={resumen}
            />
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            COMPOSICIÓN INSTITUCIONAL
          </div>

          <div className="mt-6">
            <Donut total={totalSegmentos} segments={segmentos} />
          </div>

          <div className="mt-8 space-y-3">
            {segmentos.map((segment, index) => {
              const percent =
                totalSegmentos > 0
                  ? ((Number(segment.value || 0) / totalSegmentos) * 100).toFixed(1)
                  : "0.0";

              const textClass =
                index === 0
                  ? "text-blue-600"
                  : index === 1
                  ? "text-yellow-600"
                  : index === 2
                  ? "text-emerald-600"
                  : index === 3
                  ? "text-purple-600"
                  : "text-slate-700";

              return (
                <div key={`${segment.label}-${index}`} className="flex text-sm">
                  <span className="basis-1/3 text-slate-500">{segment.label}</span>
                  <span className={`basis-1/3 font-extrabold text-center ${textClass}`}>
                    {fmtNumber(segment.value)}
                  </span>
                  <span className={`basis-1/3 font-extrabold text-right ${textClass}`}>
                    {percent}%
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