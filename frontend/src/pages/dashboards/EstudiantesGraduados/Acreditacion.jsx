import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import AccreditationTable from "../../../components/dashboard/AccreditationTable.jsx";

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

export default function Acreditacion() {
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
          throw new Error("No se pudo cargar la información de acreditación.");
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

  const d = dashboardData?.estudiantes_graduados?.acreditacion ?? {};
  const kpis = d?.kpis ?? {};
  const rows = Array.isArray(d?.matriz?.rows) ? d.matriz.rows : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Sistema de Acreditación
        </h2>
        <p className="mt-1 text-slate-500">Monitoreo de indicadores clave</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <CardKpi
          icon="🧿"
          title="Indicadores totales"
          value={fmtNumber(kpis.indicadores_totales_count)}
          subtitle="Monitoreados"
        />
        <CardKpi
          icon="✅"
          title="Cumplimiento"
          value={fmtPct(kpis.cumplimiento_global_pct)}
          subtitle="Global"
        />
        <CardKpi
          icon="⚠️"
          title="Alertas"
          value={fmtNumber(kpis.alertas_count)}
          subtitle="No cumplen criterio"
        />
      </div>

      <Panel
        title="Matriz de Acreditación"
        right={
          <div className="text-xs text-slate-400 font-semibold">
            Vinculación de Proyectos, Productos y Convenios
          </div>
        }
      >
        <AccreditationTable rows={rows} />
      </Panel>
    </div>
  );
}