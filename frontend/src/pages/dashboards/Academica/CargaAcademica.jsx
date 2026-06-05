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

function ProgressBar({ value = 0, color = "bg-emerald-500" }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
      <div className={`h-full ${color}`} style={{ width: `${v}%` }} />
    </div>
  );
}

function LoadMetric({ title, value, suffix = "", pct = 50, color }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
        <span>{title}</span>
        <span className="tabular-nums font-black text-slate-900">
          {value}
          {suffix}
        </span>
      </div>

      <ProgressBar value={pct} color={color} />
    </div>
  );
}

export default function CargaAcademicaCobertura() {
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
          throw new Error("No se pudo cargar la información de carga académica.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.carga ?? {});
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
  const dtc = data?.carga_tipo_docente?.dtc ?? {};
  const dhc = data?.carga_tipo_docente?.dhc ?? {};
  const alertas = data?.alertas ?? {};

  const cargaCoberturaCarrera = useMemo(() => {
    return data?.carga_cobertura_carrera?.items ?? [];
  }, [data]);

  const resumenEjecutivo = useMemo(() => {
    return [
      {
        indicador: "Promedio de estudiantes por docente",
        valor: fmtDecimal(kpis.estudiantes_por_docente),
        nota: "Indicador de carga global",
      },
      {
        indicador: "Promedio de secciones por docente",
        valor: fmtDecimal(kpis.secciones_por_docente),
        nota: "Carga de asignación",
      },
      {
        indicador: "Tamaño promedio de grupo",
        valor: fmtDecimal(kpis.tamano_promedio_grupo),
        nota: "Estudiantes por sección",
      },
      {
        indicador: "Cobertura global de asignaturas",
        valor: `${Number(kpis.relacion_dtc_dhc_pct || 0)}%`,
        nota: "Planificado vs impartido",
      },
      {
        indicador: "Horas/semana promedio DTC",
        valor: `${fmtDecimal(dtc.horas_semana_prom)} h`,
        nota: "Carga DTC",
      },
      {
        indicador: "Horas/semana promedio DHC",
        valor: `${fmtDecimal(dhc.horas_semana_prom)} h`,
        nota: "Carga DHC",
      },
      {
        indicador: "% secciones con sobrecupo",
        valor: `${Number(alertas.sobrecupo_pct || 0)}%`,
        nota: "Alerta de capacidad",
      },
      {
        indicador: "Capacidad aula vs estudiantes asignados",
        valor: `${Number(alertas.ocupacion_aula_pct || 0)}%`,
        nota: "Ocupación 0–100%",
      },
    ];
  }, [kpis, dtc, dhc, alertas]);

  const horasDtcPct = (Number(dtc.horas_semana_prom || 0) / 24) * 100;
  const seccionesDtcPct = (Number(dtc.secciones_prom || 0) / 5) * 100;
  const horasDhcPct = (Number(dhc.horas_semana_prom || 0) / 24) * 100;
  const seccionesDhcPct = (Number(dhc.secciones_prom || 0) / 5) * 100;

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de carga académica...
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
    <section data-view="CargaAcademicaCobertura" className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <CardKpi
          icon="👥"
          title="Estudiantes por docente"
          value={fmtDecimal(kpis.estudiantes_por_docente)}
          subtitle="Promedio global"
        />

        <CardKpi
          icon="📋"
          title="Secciones por docente"
          value={fmtDecimal(kpis.secciones_por_docente)}
          subtitle="Promedio ciclo"
        />

        <CardKpi
          icon="👨‍🎓"
          title="Tamaño promedio grupo"
          value={fmtDecimal(kpis.tamano_promedio_grupo)}
          subtitle="Estudiantes / sección"
        />

        <CardKpi
          icon="📊"
          title="Relación DTC/DHC"
          value={`${Number(kpis.relacion_dtc_dhc_pct || 0)}%`}
          subtitle="Distribución de asignaturas"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel title="Carga por DTC" icon="⚙️">
          <div className="mb-4 text-sm text-slate-500">Promedios del ciclo</div>

          <div className="space-y-4">
            <LoadMetric
              title="Horas/semana (prom.)"
              value={fmtDecimal(dtc.horas_semana_prom)}
              suffix=" h"
              pct={horasDtcPct}
              color="bg-emerald-500"
            />

            <LoadMetric
              title="Secciones asignadas (prom.)"
              value={fmtDecimal(dtc.secciones_prom)}
              pct={seccionesDtcPct}
              color="bg-sky-500"
            />
          </div>
        </Panel>

        <Panel title="Carga por DHC" icon="🕒">
          <div className="mb-4 text-sm text-slate-500">Promedios del ciclo</div>

          <div className="space-y-4">
            <LoadMetric
              title="Horas/semana (prom.)"
              value={fmtDecimal(dhc.horas_semana_prom)}
              suffix=" h"
              pct={horasDhcPct}
              color="bg-yellow-400"
            />

            <LoadMetric
              title="Secciones atendidas (prom.)"
              value={fmtDecimal(dhc.secciones_prom)}
              pct={seccionesDhcPct}
              color="bg-slate-400"
            />
          </div>
        </Panel>

        <Panel title="Alertas de carga" icon="⚠️">
          <div className="mb-4 text-sm text-slate-500">Lectura rápida</div>

          <div className="space-y-4">
            <LoadMetric
              title="Secciones con sobrecupo"
              value={`${Number(alertas.sobrecupo_pct || 0)}%`}
              pct={alertas.sobrecupo_pct}
              color="bg-yellow-400"
            />

            <LoadMetric
              title="Capacidad aula vs estudiantes asignados"
              value={`${Number(alertas.ocupacion_aula_pct || 0)}%`}
              pct={alertas.ocupacion_aula_pct}
              color="bg-emerald-500"
            />
          </div>
        </Panel>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">
              Carga y cobertura por carrera
            </h3>
            <p className="text-sm text-slate-500">
              Vista resumida para detectar cuellos de botella.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Carrera</th>
                <th className="py-3 pr-4 font-bold">Secciones</th>
                <th className="py-3 pr-4 font-bold">Estudiantes</th>
                <th className="py-3 pr-4 font-bold">Est/Sección</th>
                <th className="py-3 pr-4 font-bold">Est/Docente</th>
                <th className="py-3 pr-4 font-bold">Cobertura %</th>
                <th className="py-3 pr-4 font-bold">DTC%</th>
                <th className="py-3 font-bold">DHC%</th>
              </tr>
            </thead>

            <tbody>
              {cargaCoberturaCarrera.map((item, index) => (
                <tr
                  key={`${item.carrera}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.carrera}</td>
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {fmtNumber(item.secciones)}
                  </td>
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {fmtNumber(item.estudiantes)}
                  </td>
                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtDecimal(item.est_por_seccion)}
                  </td>
                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtDecimal(item.est_por_docente)}
                  </td>
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {Number(item.cobertura_pct || 0)}%
                  </td>
                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {Number(item.dtc_pct || 0)}%
                  </td>
                  <td className="py-4 font-semibold text-slate-700">
                    {Number(item.dhc_pct || 0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">
              Resumen ejecutivo
            </h3>
            <p className="text-sm text-slate-500">
              Indicadores clave de la categoría 3.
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
                  <td className="py-4 pr-4 text-slate-700">{item.indicador}</td>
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