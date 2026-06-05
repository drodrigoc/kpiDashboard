import { useEffect, useState } from "react";

import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Donut from "../../../components/dashboard/Donut.jsx";
import ComplianceChart from "../../../components/dashboard/ComplianceChart.jsx";

function fmtPct(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v}%`;
}

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

export default function OverviewAdministracion() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/administracion`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información.");
        }

        const json = await res.json(); // 🔥 corregido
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

  const d = dashboardData?.administracion?.overview;
  const kpis = d?.kpis ?? {};
  const cumplimientoMensual = d?.charts?.cumplimiento_mensual ?? [];
  const donutSegments = d?.donut?.segments ?? [];

  return (
    <div className="space-y-6">
      {/* Header del dashboard */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Dashboard de Administración
          </h1>
          <p className="text-sm text-slate-500">
            Visualización general de indicadores institucionales.
          </p>
        </div>
      </div>


      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🏛️"
          title="Cumplimiento Institucional"
          value={fmtPct(kpis.cumplimiento_institucional_pct)}
          subtitle="Global"
          tone="blue"
        />
        <CardKpi
          icon="🏢"
          title="Ocupación de Campus"
          value={fmtPct(kpis.ocupacion_campus_pct)}
          subtitle="Promedio"
          tone="green"
        />
        <CardKpi
          icon="🧾"
          title="Trámites Resueltos"
          value={fmtPct(kpis.tramites_resueltos_pct)}
          subtitle="Eficiencia"
          tone="blue"
        />
        <CardKpi
          icon="✅"
          title="Indicadores en Verde"
          value={fmtNumber(kpis.indicadores_verde_count)}
          subtitle="Activos"
          tone="green"
        />
      </div>

      {/* Lower panels */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <ComplianceChart
            title="Evolución de cumplimiento"
            minValue={0}
            maxValue={100}
            dataMensual={cumplimientoMensual}
          />
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Cumplimiento acreditación
          </div>

          <div className="mt-6">
            <Donut total={"100%"} segments={donutSegments} />
          </div>

          <div className="mt-8 space-y-3">
            {donutSegments.map((s) => (
              <div
                key={s.label}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-slate-500">{s.label}</span>
                <span
                  className="font-extrabold"
                  style={{ color: s.color }}
                >
                  {fmtPct(s.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}