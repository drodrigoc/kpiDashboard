import { useEffect, useMemo, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function MiniMetricCard({ title, value, subtitle = "Meta sugerida" }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="text-sm font-extrabold text-slate-700">{title}</div>
      <div className="mt-3 text-2xl font-black text-slate-900 tabular-nums">
        {value}
      </div>
      <div className="mt-2 text-sm text-slate-500">{subtitle}</div>
    </div>
  );
}

function CapCard({ title, value }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="text-sm font-extrabold text-slate-700">{title}</div>
      <div className="mt-3 text-3xl font-black text-slate-900 tabular-nums">
        {Number(value || 0).toFixed(1)}
      </div>
      <div className="mt-2 text-sm text-slate-500">
        eventos / docente (prom.)
      </div>
    </div>
  );
}

export default function DesempenioGestionDocente() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchAcademica() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(API_URL);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de desempeño docente.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.desempenio_docente ?? {});
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Error al conectar con la API de académica.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAcademica();

    return () => {
      cancelled = true;
    };
  }, []);

  const kpis = data?.kpis ?? {};
  const rotacion = data?.rotacion_anual ?? {};
  const participacion = data?.participacion_institucional ?? {};
  const capacitaciones = data?.capacitaciones ?? {};

  const resumenEjecutivo = useMemo(() => {
    return data?.resumen_ejecutivo?.items ?? [];
  }, [data]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de desempeño docente...
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-red-50 border border-red-200 p-6 shadow-sm">
          <p className="font-semibold text-red-700">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section data-view="DesempenioGestionDocente" className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <CardKpi
          icon="⭐"
          title="Evaluación docente (prom.)"
          value={Number(kpis.evaluacion_docente_prom || 0).toFixed(1)}
          subtitle="Escala 0–10"
        />

        <CardKpi
          icon="🕒"
          title="Entrega de calificaciones"
          value={Number(kpis.entrega_calificaciones_dias || 0).toFixed(1)}
          subtitle="Días promedio"
        />

        <CardKpi
          icon="👨‍🏫"
          title="Cobertura por tipo docente"
          value={`${Number(kpis.cobertura_dtc_pct || 0)}%`}
          subtitle="% de cobertura por DTC"
        />

        <CardKpi
          icon="🛡️"
          title="Estabilidad docente"
          value={`${Number(kpis.estabilidad_docente_pct || 0)}%`}
          subtitle="% recurrentes"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Rotación anual" icon="🔁">
          <div className="text-sm text-slate-500 mb-4">DTC y DHC</div>

          <div className="grid grid-cols-1 gap-4">
            <MiniMetricCard
              title="Rotación DTC"
              value={`${Number(rotacion.dtc_pct || 0)}%`}
              subtitle="Menor es mejor"
            />

            <MiniMetricCard
              title="Rotación DHC"
              value={`${Number(rotacion.dhc_pct || 0)}%`}
              subtitle="Menor es mejor"
            />
          </div>
        </Panel>

        <Panel title="Participación institucional" icon="🧩">
          <div className="text-sm text-slate-500 mb-4">
            Investigación y proyección social
          </div>

          <div className="grid grid-cols-1 gap-4">
            <MiniMetricCard
              title="% docentes en investigación"
              value={`${Number(participacion.docentes_investigacion_pct || 0)}%`}
            />

            <MiniMetricCard
              title="% docentes en proyección social"
              value={`${Number(
                participacion.docentes_proyeccion_social_pct || 0
              )}%`}
            />
          </div>
        </Panel>

        <Panel title="Capacitaciones (últ. 3 años)" icon="📚">
          <div className="text-sm text-slate-500 mb-4">
            Especialidad vs áreas académicas
          </div>

          <div className="grid grid-cols-1 gap-4">
            <CapCard
              title="En especialidad"
              value={capacitaciones.especialidad_prom}
            />

            <CapCard
              title="Académicas"
              value={capacitaciones.academicas_prom}
            />
          </div>
        </Panel>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">
              Resumen ejecutivo
            </h3>

            <p className="text-sm text-slate-500">
              Indicadores clave de la categoría 2.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Indicador</th>
                <th className="py-3 pr-4 font-bold">Valor</th>
                <th className="py-3 font-bold">Nota</th>
              </tr>
            </thead>

            <tbody>
              {resumenEjecutivo.map((item, index) => (
                <tr
                  key={`${item.indicador}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">
                    {item.indicador}
                  </td>

                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {item.valor}
                  </td>

                  <td className="py-4 text-slate-600">{item.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}