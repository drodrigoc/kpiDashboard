import { useEffect, useMemo, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

function fmtDecimal(value, digits = 1) {
  return Number(value || 0).toFixed(digits);
}

function StatRangeCard({ title, value }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm font-extrabold text-slate-700">{title}</div>
        <div className="text-2xl font-black text-slate-900 tabular-nums">
          {value}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm font-extrabold text-slate-700">{title}</div>
        <div className="text-xl font-black text-slate-900 tabular-nums">
          {value}
        </div>
      </div>

      {subtitle && (
        <div className="mt-2 text-xs font-semibold text-slate-500">
          {subtitle}
        </div>
      )}
    </div>
  );
}

export default function PermanenciaTrayectoriaEstudiantil() {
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
          throw new Error("No se pudo cargar la información de permanencia.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.permanencia ?? {});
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
  const cargaCiclo = data?.carga_ciclo ?? {};
  const progresoIrregular = data?.progreso_irregular ?? {};
  const promediosAcademicos = data?.promedios_academicos ?? {};

  const permanenciaPorCarrera = useMemo(() => {
    return data?.permanencia_por_carrera?.items ?? [];
  }, [data]);

  const resumenEjecutivo = useMemo(() => {
    return [
      {
        indicador: "Tasa de retención interanual",
        valor: `${Number(kpis.retencion_interanual_pct || 0)}%`,
        nota: "Global",
      },
      {
        indicador: "Tasa de deserción",
        valor: `${fmtDecimal(kpis.desercion_pct)}%`,
        nota: "Global",
      },
      {
        indicador: "Tasa de retiros de asignaturas",
        valor: `${fmtDecimal(kpis.retiros_asignaturas_pct)}%`,
        nota: "Global",
      },
      {
        indicador: "Promedio de asignaturas inscritas por estudiante por ciclo",
        valor: fmtDecimal(cargaCiclo.asignaturas_inscritas_prom),
        nota: "Promedio",
      },
      {
        indicador: "Promedio de asignaturas aprobadas por estudiante por ciclo",
        valor: fmtDecimal(cargaCiclo.asignaturas_aprobadas_prom),
        nota: "Promedio",
      },
      {
        indicador: "Índice de avance académico",
        valor: `${Number(kpis.indice_avance_academico_pct || 0)}%`,
        nota: "Aprobadas / plan",
      },
      {
        indicador: "Porcentaje de estudiantes con progreso irregular",
        valor: `${Number(progresoIrregular.progreso_irregular_pct || 0)}%`,
        nota: "Global",
      },
      {
        indicador: "Tasa de retiros por asignatura",
        valor: `${fmtDecimal(progresoIrregular.tasa_retiros_asignatura_pct)}%`,
        nota: "Retiros / inscripciones",
      },
      {
        indicador: "Tasa de reincidencia en reprobación por asignatura",
        valor: `${Number(progresoIrregular.reincidencia_reprobacion_pct || 0)}%`,
        nota: "Global",
      },
      {
        indicador: "Promedio de notas",
        valor: fmtDecimal(promediosAcademicos.promedio_notas),
        nota: "Escala 0–10",
      },
      {
        indicador: "Promedio CUM",
        valor: fmtDecimal(promediosAcademicos.promedio_cum),
        nota: "Escala 0–10",
      },
    ];
  }, [kpis, cargaCiclo, progresoIrregular, promediosAcademicos]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de permanencia...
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
    <section data-view="PermanenciaTrayectoriaEstudiantil" className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Categoría 5 · Permanencia y trayectoria estudiantil
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Retención, deserción, retiros de asignaturas, carga académica por
            ciclo e índice de avance.
          </p>
        </div>

        <button className="text-sm font-semibold text-slate-500 hover:text-slate-800">
          Volver a vista general
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <CardKpi
          icon="🛡️"
          title="Retención interanual"
          value={`${Number(kpis.retencion_interanual_pct || 0)}%`}
          subtitle="Global"
        />

        <CardKpi
          icon="⚠️"
          title="Deserción"
          value={`${fmtDecimal(kpis.desercion_pct)}%`}
          subtitle="Global"
        />

        <CardKpi
          icon="↩️"
          title="Retiros de asignaturas"
          value={`${fmtDecimal(kpis.retiros_asignaturas_pct)}%`}
          subtitle="Tasa global"
        />

        <CardKpi
          icon="↗️"
          title="Índice de avance académico"
          value={`${Number(kpis.indice_avance_academico_pct || 0)}%`}
          subtitle="Aprobadas / plan"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel title="Carga por ciclo" icon="🗓️">
          <p className="mb-6 text-sm text-slate-500">
            Promedios por estudiante
          </p>

          <div className="space-y-5">
            <StatRangeCard
              title="Asignaturas inscritas (prom.)"
              value={fmtDecimal(cargaCiclo.asignaturas_inscritas_prom)}
            />

            <StatRangeCard
              title="Asignaturas aprobadas (prom.)"
              value={fmtDecimal(cargaCiclo.asignaturas_aprobadas_prom)}
            />
          </div>
        </Panel>

        <Panel title="Progreso irregular" icon="🔀">
          <p className="mb-6 text-sm text-slate-500">Desviaciones del plan</p>

          <div className="space-y-5">
            <MetricCard
              title="% con progreso irregular"
              value={`${Number(progresoIrregular.progreso_irregular_pct || 0)}%`}
              subtitle="Reprobación + retiros"
            />

            <MetricCard
              title="Tasa de retiros (asignatura)"
              value={`${fmtDecimal(
                progresoIrregular.tasa_retiros_asignatura_pct
              )}%`}
              subtitle="Retiros de asignaturas / total de inscripciones"
            />

            <MetricCard
              title="Reincidencia en reprobación"
              value={`${Number(
                progresoIrregular.reincidencia_reprobacion_pct || 0
              )}%`}
            />
          </div>
        </Panel>

        <Panel title="Promedios académicos" icon="∑">
          <p className="mb-6 text-sm text-slate-500">
            Promedios e indicador de dispersión
          </p>

          <div className="space-y-5">
            <StatRangeCard
              title="Promedio de notas"
              value={fmtDecimal(promediosAcademicos.promedio_notas)}
            />

            <StatRangeCard
              title="Promedio CUM"
              value={fmtDecimal(promediosAcademicos.promedio_cum)}
            />
          </div>
        </Panel>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">
              Permanencia por carrera
            </h3>

            <p className="text-sm text-slate-500">
              Comparación para intervención focalizada.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Carrera</th>
                <th className="py-3 pr-4 font-bold">Activos</th>
                <th className="py-3 pr-4 font-bold">Retención %</th>
                <th className="py-3 pr-4 font-bold">Deserción %</th>
                <th className="py-3 pr-4 font-bold">Retiros asig.</th>
                <th className="py-3 pr-4 font-bold">Inscritas (prom.)</th>
                <th className="py-3 font-bold">Aprobadas (prom.)</th>
              </tr>
            </thead>

            <tbody>
              {permanenciaPorCarrera.map((item, index) => (
                <tr
                  key={`${item.carrera}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.carrera}</td>

                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {fmtNumber(item.activos)}
                  </td>

                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {Number(item.retencion_pct || 0)}%
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtDecimal(item.desercion_pct)}%
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtNumber(item.retiros)}
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtDecimal(item.inscritas)}
                  </td>

                  <td className="py-4 font-semibold text-slate-700">
                    {fmtDecimal(item.aprobadas)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4">
          <h3 className="text-lg font-extrabold text-slate-800">
            Resumen ejecutivo
          </h3>

          <p className="text-sm text-slate-500">
            Indicadores clave de la categoría 5.
          </p>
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