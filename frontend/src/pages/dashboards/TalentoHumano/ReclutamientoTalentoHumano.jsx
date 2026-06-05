import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

export default function ReclutamientoTalentoHumano() {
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
          throw new Error("No se pudo cargar la información de reclutamiento.");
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

  const kpis = data?.talento_humano?.reclutamiento?.kpis ?? {};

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
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
          PROCESO DE SELECCIÓN Y RECLUTAMIENTO
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <CardKpi
            icon="⏳"
            title="Tiempo promedio de contratación"
            value={`${Number(kpis.tiempo_promedio_contratacion_dias ?? 0)}`}
            subtitle="DÍAS (desde vacante hasta contratación)"
          />

          <CardKpi
            icon="✅"
            title="Vacantes cubiertas"
            value={`${Number(kpis.vacantes_cubiertas_pct ?? 0)}%`}
            subtitle="Porcentaje de cobertura"
          />

          <CardKpi
            icon="👥"
            title="Candidatos por vacante"
            value={Number(kpis.candidatos_por_vacante ?? 0)}
            subtitle="Promedio de postulantes"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardKpi
            icon="🔄"
            title="Contrataciones internas"
            value={`${Number(kpis.contrataciones_internas_pct ?? 0)}%`}
            subtitle="Promoción y movilidad interna"
          />

          <CardKpi
            icon="🌍"
            title="Contrataciones externas"
            value={`${Number(kpis.contrataciones_externas_pct ?? 0)}%`}
            subtitle="Incorporación externa"
          />
        </div>
      </div>
    </div>
  );
}