import { useEffect, useState } from "react";

import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import IndicatorRow from "../../../components/dashboard/IndicatorRow.jsx";
import Donut from "../../../components/dashboard/Donut.jsx";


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

function toNum(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? v : fallback;
}

export default function Overview() {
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

  const d = dashboardData?.estudiantes_graduados?.overview;

  const kpis = d?.kpis ?? {};
  const donut = d?.donut ?? {};

  const indicadores =
    d?.indicadores_clave?.items && Array.isArray(d.indicadores_clave.items)
      ? d.indicadores_clave.items
      : [];

  const segments =
    Array.isArray(donut?.segments) && donut.segments.length
      ? donut.segments
      : [
          { label: "Antiguo Ingreso", value: 80, color: "#2563eb" },
          { label: "Nuevo Ingreso", value: 20, color: "#22c55e" }
        ];

  const totalDonut =
    donut?.total != null
      ? donut.total
      : toNum(kpis.antiguo_ingreso_count, 0) + toNum(kpis.nuevo_ingreso_count, 0);

  const segA = segments[0] ?? { label: "Antiguo Ingreso", value: 0 };
  const segB = segments[1] ?? { label: "Nuevo Ingreso", value: 0 };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🎓"
          title="Becados activos"
          value={fmtNumber(kpis.becados_activos_count)}
          subtitle="Total general"
        />
        <CardKpi
          icon="👥"
          title="Antiguo ingreso"
          value={fmtNumber(kpis.antiguo_ingreso_count)}
          subtitle="Estudiantes regulares"
        />
        <CardKpi
          icon="🧑‍🎓"
          title="Nuevo ingreso"
          value={fmtNumber(kpis.nuevo_ingreso_count)}
          subtitle="Pre-U + Exonerados + Equiv."
        />
        <CardKpi
          icon="🛡️"
          title="Acreditación"
          value={fmtPct(kpis.acreditacion_pct)}
          subtitle="Indicadores cumplidos"
        />
      </div>

      {/* Lower panels */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Estado de Indicadores */}
        <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Estado de Indicadores Clave
          </div>

          <div className="mt-5 space-y-4">
            {indicadores.map((it, idx) => (
              <IndicatorRow
                key={it.key ?? idx}
                icon={it.icon ?? "📌"}
                title={it.title ?? "Indicador"}
                subtitle={it.subtitle ?? ""}
                rightTop={it.rightTop ?? ""}
                rightBottom={it.rightBottom ?? ""}
                rightBottomTone={it.rightBottomTone ?? "info"}
              />
            ))}
          </div>
        </div>

        {/* Resumen Distribución */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Resumen Distribución
          </div>

          <div className="mt-6">
            <Donut total={fmtNumber(segA.value+segB.value)} segments={segments} />
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">{segA.label}</span>
              <span className="font-extrabold text-blue-600">
                {fmtNumber(segA.value)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">{segB.label}</span>
              <span className="font-extrabold text-emerald-600">
                {fmtNumber(segB.value)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}