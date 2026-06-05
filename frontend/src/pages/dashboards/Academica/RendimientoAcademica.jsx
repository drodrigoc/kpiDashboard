import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

function fmtDecimal(value, digits = 1) {
  return Number(value || 0).toFixed(digits);
}

export default function RendimientoAcademico() {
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
          throw new Error("No se pudo cargar la información de rendimiento.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.rendimiento ?? {});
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

  const rendimientoPorAsignatura = useMemo(() => {
    return data?.rendimiento_por_asignatura?.items ?? [];
  }, [data]);

  const asignaturasCriticas = useMemo(() => {
    return [...rendimientoPorAsignatura]
      .sort((a, b) => Number(b.reprobacion_pct || 0) - Number(a.reprobacion_pct || 0))
      .slice(0, 3)
      .map((item) => item.asignatura)
      .join("; ");
  }, [rendimientoPorAsignatura]);

  const resumenEjecutivo = useMemo(() => {
    return [
      {
        indicador: "Tasa global de aprobación",
        valor: `${Number(kpis.aprobacion_global_pct || 0)}%`,
        nota: "Global",
      },
      {
        indicador: "Tasa global de reprobación",
        valor: `${Number(kpis.reprobacion_global_pct || 0)}%`,
        nota: "Global",
      },
      {
        indicador: "Tasa de reincidencia en reprobación por asignatura",
        valor: `${Number(kpis.reincidencia_reprobacion_pct || 0)}%`,
        nota: "Global",
      },
      {
        indicador: "Promedio de calificaciones por asignatura",
        valor: fmtDecimal(kpis.nota_promedio_global),
        nota: "Escala 0–10",
      },
      {
        indicador: "Asignaturas con mayor reprobación",
        valor: asignaturasCriticas || "Sin datos",
        nota: "Top 3 según reprobación",
      },
    ];
  }, [kpis, asignaturasCriticas]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de rendimiento académico...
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
    <section data-view="RendimientoAcademico" className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Categoría 6 · Rendimiento académico
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Aprobación, reprobación, reincidencia y asignaturas críticas.
          </p>
        </div>

        <button className="text-sm font-semibold text-slate-500 hover:text-slate-800">
          Volver a vista general
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <CardKpi
          icon="✅"
          title="Tasa global de aprobación"
          value={`${Number(kpis.aprobacion_global_pct || 0)}%`}
          subtitle="Global"
        />

        <CardKpi
          icon="✖️"
          title="Tasa global de reprobación"
          value={`${Number(kpis.reprobacion_global_pct || 0)}%`}
          subtitle="Global"
        />

        <CardKpi
          icon="🔁"
          title="Reincidencia en reprobación"
          value={`${Number(kpis.reincidencia_reprobacion_pct || 0)}%`}
          subtitle="% 2+ veces"
        />

        <CardKpi
          icon="⚙️"
          title="Nota promedio (global)"
          value={fmtDecimal(kpis.nota_promedio_global)}
          subtitle="Escala 0–10"
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4">
          <h3 className="text-lg font-extrabold text-slate-800">
            Promedio y reprobación por asignatura
          </h3>

          <p className="text-sm text-slate-500">
            Filtrar asignaturas que requieren intervención.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Asignatura</th>
                <th className="py-3 pr-4 font-bold">Carrera</th>
                <th className="py-3 pr-4 font-bold">Inscritos</th>
                <th className="py-3 pr-4 font-bold">Aprobación %</th>
                <th className="py-3 pr-4 font-bold">Reprobación %</th>
                <th className="py-3 font-bold">Nota prom.</th>
              </tr>
            </thead>

            <tbody>
              {rendimientoPorAsignatura.map((item, index) => (
                <tr
                  key={`${item.asignatura}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">
                    {item.asignatura}
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {item.carrera}
                  </td>

                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {fmtNumber(item.inscritos)}
                  </td>

                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {Number(item.aprobacion_pct || 0)}%
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {Number(item.reprobacion_pct || 0)}%
                  </td>

                  <td className="py-4 font-extrabold text-slate-900">
                    {fmtDecimal(item.nota)}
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
            Indicadores clave de la categoría 6.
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