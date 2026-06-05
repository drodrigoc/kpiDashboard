import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

export default function SeguridadTalentoHumano() {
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
          throw new Error("No se pudo cargar la información de seguridad.");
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

  const seguridad = data?.talento_humano?.seguridad?.kpis ?? {};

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
          SEGURIDAD Y SALUD OCUPACIONAL
        </div>

        <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
          <CardKpi
            icon="⚠️"
            title="Tasa de accidentes laborales"
            value={Number(seguridad.tasa_accidentes_laborales ?? 0)+"%"}
          />

          <CardKpi
            icon="🛡️"
            title="Días sin accidente incapacitante"
            value={Number(seguridad.dias_sin_accidente_incapacitante ?? 0)}
            subtitle="Seguimiento continuo de seguridad"
          />

          <CardKpi
            icon="📝"
            title="Incidentes reportados"
            value={Number(seguridad.incidentes_reportados ?? 0)}
            subtitle="Eventos sin lesión"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
          <CardKpi
            icon="📊"
            title="Capacitaciones de seguridad"
            value={`${Number(seguridad.capacitacion_seguridad_pct ?? 0)}%`}
            subtitle={`Capacitados: ${Number(seguridad.personas_capacitadas ?? 0)}`}
          />

          <CardKpi
            icon="⏱️"
            title="Horas promedio de capacitación"
            value={Number(seguridad.horas_promedio_capacitacion ?? 0)}
            subtitle="Horas por colaborador"
          />

          <CardKpi
            icon="🔎"
            title="Inspecciones realizadas"
            value={Number(seguridad.inspecciones_realizadas ?? 0)}
            subtitle="Cumplimiento del plan anual"
          />
        </div>
      </div>
    </div>
  );
}