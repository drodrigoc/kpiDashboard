import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import AccreditationTable from "../../../components/dashboard/AccreditationTable.jsx";

function fmtNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("es-SV");
}

function fmtPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0%";
  return `${n}%`;
}

export default function AcreditacionProyeccionSocial() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/proyeccion`);
        if (!res.ok) {
          throw new Error("No se pudo cargar la información de proyección.");
        }

        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Ocurrió un error al cargar los datos.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const kpis = data?.proyeccion_social?.acreditacion?.kpis ?? {};
  const rows = data?.proyeccion_social?.acreditacion?.matriz?.rows ?? [];

  if (loading) {
    return <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-600">Cargando datos...</div>;
  }

  if (error) {
    return <div className="bg-red-50 rounded-2xl border border-red-200 p-6 text-red-700">{error}</div>;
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
          value={fmtNumber(kpis.indicadores_totales)}
          subtitle="Monitoreados"
        />
        <CardKpi
          icon="✅"
          title="Cumplimiento"
          value={fmtPercent(kpis.cumplimiento_global_pct)}
          subtitle="Global"
        />
        <CardKpi
          icon="⚠️"
          title="Alertas"
          value={fmtNumber(kpis.alertas)}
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