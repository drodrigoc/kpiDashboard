import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import AccreditationTable from "../../../components/dashboard/AccreditationTable.jsx";

const emptyData = {
  calidad: {
    acreditacion: {
      kpis: {
        indicadores_totales_count: 0,
        cumplimiento_global_pct: 0,
        alertas_count: 0,
      },
      matriz: {
        rows: [],
      },
    },
  },
};

export default function AcreditacionCalidad() {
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
        if (!res.ok) throw new Error("No se pudo cargar la información de calidad.");

        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) setError(err.message || "Error al cargar los datos.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const d = data?.calidad?.acreditacion ?? {};
  const kpis = d?.kpis ?? {};
  const rows = d?.matriz?.rows ?? [];

  if (loading) return <div className="text-slate-600 font-semibold">Cargando datos...</div>;
  if (error) return <div className="text-red-600 font-semibold">{error}</div>;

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
          value={kpis.indicadores_totales_count ?? 0}
          subtitle="Monitoreados"
        />
        <CardKpi
          icon="✅"
          title="Cumplimiento"
          value={`${kpis.cumplimiento_global_pct ?? 0}%`}
          subtitle="Global"
        />
        <CardKpi
          icon="⚠️"
          title="Alertas"
          value={kpis.alertas_count ?? 0}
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