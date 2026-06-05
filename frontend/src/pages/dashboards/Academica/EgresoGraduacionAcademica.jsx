import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

function fmtDecimal(value) {
  return Number(value || 0).toFixed(1);
}

export default function EgresoGraduacionEficienciaTerminal() {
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
          throw new Error("No se pudo cargar la información de egreso.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.egreso ?? {});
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

  const egresoGraduacionPorCarrera = useMemo(() => {
    return data?.egreso_graduacion_por_carrera?.items ?? [];
  }, [data]);

  const resumenEjecutivo = useMemo(() => {
    return [
      {
        indicador: "Egresados totales",
        valor: fmtNumber(kpis.egresados_totales_count),
      },
      {
        indicador: "Graduados totales",
        valor: fmtNumber(kpis.graduados_totales_count),
      },
      {
        indicador: "Tasa de titulación",
        valor: `${Number(kpis.tasa_titulacion_pct || 0)}%`,
      },
      {
        indicador: "Graduación oportuna",
        valor: `${Number(kpis.graduacion_oportuna_pct || 0)}%`,
      },
    ];
  }, [kpis]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de egreso y graduación...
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
    <section data-view="EgresoGraduacionEficienciaTerminal" className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-black text-slate-900">
          Categoría 7 · Egreso, graduación y eficiencia terminal
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Egresados, graduados, titulación, tiempos y eficiencia terminal.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <CardKpi
          icon="🎓"
          title="Número de egresados"
          value={fmtNumber(kpis.egresados_totales_count)}
          subtitle="Total del periodo"
        />

        <CardKpi
          icon="🏅"
          title="Número de graduados"
          value={fmtNumber(kpis.graduados_totales_count)}
          subtitle="Total del periodo"
        />

        <CardKpi
          icon="📜"
          title="Tasa de titulación"
          value={`${Number(kpis.tasa_titulacion_pct || 0)}%`}
          subtitle="Graduados / egresados"
        />

        <CardKpi
          icon="⏱️"
          title="Graduación oportuna"
          value={`${Number(kpis.graduacion_oportuna_pct || 0)}%`}
          subtitle="Dentro del tiempo esperado"
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4">
          <h3 className="text-lg font-extrabold text-slate-800">
            Egreso y graduación por carrera
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Carrera</th>
                <th className="py-3 pr-4 font-bold">Egresados</th>
                <th className="py-3 pr-4 font-bold">Graduados</th>
                <th className="py-3 pr-4 font-bold">Titulación %</th>
                <th className="py-3 font-bold">
                  Tiempo egreso–grado (años)
                </th>
              </tr>
            </thead>

            <tbody>
              {egresoGraduacionPorCarrera.map((item, index) => (
                <tr
                  key={`${item.carrera}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.carrera}</td>
                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtNumber(item.egresados)}
                  </td>
                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtNumber(item.graduados)}
                  </td>
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {Number(item.titulacion_pct || 0)}%
                  </td>
                  <td className="py-4 font-semibold text-slate-700">
                    {fmtDecimal(item.tiempo_anios)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Resumen ejecutivo
        </h3>

        <div className="divide-y divide-slate-100">
          {resumenEjecutivo.map((item, index) => (
            <div
              key={`${item.indicador}-${index}`}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span className="text-slate-700">{item.indicador}</span>
              <span className="font-extrabold text-slate-900">
                {item.valor}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}