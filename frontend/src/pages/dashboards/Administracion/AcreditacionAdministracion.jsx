import { useEffect, useState } from "react";

import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import AccreditationTable from "../../../components/dashboard/AccreditationTable.jsx";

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

export default function AcreditacionAdministracion() {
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
  const d = dashboardData?.administracion?.acreditacion;

  const kpis = d?.kpis ?? {};
  const rows = d?.matriz?.rows ?? [];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <CardKpi
          icon="📌"
          title="Indicadores totales"
          value={fmtNumber(kpis.indicadores_totales_count)}
          subtitle="Matriz completa"
          tone="blue"
        />
        <CardKpi
          icon="🧩"
          title="Cumplimiento global"
          value={fmtPct(kpis.cumplimiento_global_pct)}
          subtitle="Promedio general"
          tone="green"
        />
        <CardKpi
          icon="🚨"
          title="Alertas"
          value={fmtNumber(kpis.alertas_count)}
          subtitle="Pendientes"
          tone="red"
        />
      </div>

      {/* Tabla */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 flex items-center justify-between">
          <div className="text-lg font-extrabold text-slate-900">
            Matriz de Indicadores (Acreditación)
          </div>
          <div className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
            Administración
          </div>
        </div>

        <div className="px-6 pb-6">
          {/* El componente ya maneja el render de la tabla.
              Le pasamos rows desde JSON y dejamos que él pinte los estados. */}
          <AccreditationTable rows={rows} />

          {!rows.length && (
            <div className="pt-6 text-sm text-slate-500">
              No hay filas en la matriz de acreditación.
            </div>
          )}
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}