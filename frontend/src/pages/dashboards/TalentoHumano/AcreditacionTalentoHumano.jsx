import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import AccreditationTable from "../../../components/dashboard/AccreditationTable.jsx";

export default function AcreditacionTalentoHumano() {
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
          throw new Error("No se pudo cargar la información de acreditación.");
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

  const d = data?.talento_humano?.acreditacion ?? {};
  const kpis = d?.kpis ?? {};
  const rows = d?.matriz?.rows ?? [];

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
          value={Number(kpis.indicadores_totales_count ?? 0)}
          subtitle="Monitoreados"
        />
        <CardKpi
          icon="✅"
          title="Cumplimiento"
          value={`${Number(kpis.cumplimiento_global_pct ?? 0)}%`}
          subtitle="Global"
        />
        <CardKpi
          icon="⚠️"
          title="Alertas"
          value={Number(kpis.alertas_count ?? 0)}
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