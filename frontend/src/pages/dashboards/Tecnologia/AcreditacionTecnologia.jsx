import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import AccreditationTable from "../../../components/dashboard/AccreditationTable.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtPercent(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v}%`;
}

export default function AcreditacionTecnologia() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/tecnologia`);
        if (!res.ok) {
          throw new Error("No se pudieron cargar los datos de tecnología.");
        }

        const data = await res.json();

        if (!cancelled) {
          setDashboardData(data);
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

  const acreditacion = dashboardData?.tecnologia?.acreditacion ?? {};
  const kpis = acreditacion?.kpis ?? {};
  const rows = acreditacion?.matriz?.rows ?? [];

  const indicadoresTotalesValue = fmtNumber(kpis?.indicadores_totales_count);
  const cumplimientoGlobalValue = fmtPercent(kpis?.cumplimiento_global_pct);
  const alertasValue = fmtNumber(kpis?.alertas_count);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600 font-medium">
          Cargando datos de acreditación de tecnología...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-3xl p-6 shadow-sm">
        <p className="font-semibold">Error</p>
        <p>{error}</p>
      </div>
    );
  }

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
          value={indicadoresTotalesValue}
          subtitle="Monitoreados"
        />
        <CardKpi
          icon="✅"
          title="Cumplimiento"
          value={cumplimientoGlobalValue}
          subtitle="Global"
        />
        <CardKpi
          icon="⚠️"
          title="Alertas"
          value={alertasValue}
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