import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

function fmtDecimal(value) {
  return Number(value || 0).toFixed(1);
}

function hexToTailwindFallback(hex) {
  return hex || "#0ea5e9";
}

function SimpleBar({ label, value, color = "#0ea5e9" }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="font-extrabold text-slate-900">{pct}%</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full"
          style={{
            width: `${pct}%`,
            backgroundColor: hexToTailwindFallback(color),
          }}
        />
      </div>
    </div>
  );
}

export default function TrabajoGraduacionEmpleabilidad() {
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
          throw new Error("No se pudo cargar la información de empleabilidad.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.empleabilidad ?? {});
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

  const trabajoGraduacionPorCarrera = useMemo(() => {
    return data?.trabajo_graduacion_por_carrera?.items ?? [];
  }, [data]);

  const tipoEmpleo = useMemo(() => {
    return data?.tipo_empleo?.segments ?? [];
  }, [data]);

  const reprobacionGeneral = useMemo(() => {
    if (!trabajoGraduacionPorCarrera.length) return 0;

    const total = trabajoGraduacionPorCarrera.reduce(
      (acc, item) => acc + Number(item.reprobados_pct || 0),
      0
    );

    return total / trabajoGraduacionPorCarrera.length;
  }, [trabajoGraduacionPorCarrera]);

  const revisionesPromedio = useMemo(() => {
    if (!trabajoGraduacionPorCarrera.length) return 0;

    const total = trabajoGraduacionPorCarrera.reduce(
      (acc, item) => acc + Number(item.revisiones || 0),
      0
    );

    return total / trabajoGraduacionPorCarrera.length;
  }, [trabajoGraduacionPorCarrera]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de empleabilidad...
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
    <section data-view="TrabajoGraduacionEmpleabilidad" className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-black text-slate-900">
          Categoría 8 · Trabajo de graduación y empleabilidad
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Aprobación/reprobación de trabajos, revisiones, tiempos y
          empleabilidad al egreso.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <CardKpi
          icon="🔎"
          title="Total trabajos graduación"
          value={`${Number(kpis.trabajos_graduacion_count || 0)}`}
          subtitle="Promedio por trabajo"
        />

        <CardKpi
          icon="✅"
          title="% trabajos aprobados"
          value={`${Number(kpis.aprobacion_trabajos_pct || 0)}%`}
          subtitle="Aprobación general"
        />

        <CardKpi
          icon="💼"
          title="Empleabilidad (egreso)"
          value={`${Number(kpis.empleabilidad_graduados_pct || 0)}%`}
          subtitle="Inserción laboral"
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Trabajo de graduación por carrera
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Carrera</th>
                <th className="py-3 pr-4 font-bold">Trabajos</th>
                <th className="py-3 pr-4 font-bold">% aprobados</th>
                <th className="py-3 pr-4 font-bold">% reprobados</th>
                <th className="py-3 pr-4 font-bold">Revisiones prom.</th>
                <th className="py-3 font-bold">Tiempo a graduación (meses)</th>
              </tr>
            </thead>

            <tbody>
              {trabajoGraduacionPorCarrera.map((item, index) => (
                <tr
                  key={`${item.carrera}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.carrera}</td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtNumber(item.trabajos)}
                  </td>

                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {Number(item.aprobados_pct || 0)}%
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {Number(item.reprobados_pct || 0)}%
                  </td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtDecimal(item.revisiones)}
                  </td>

                  <td className="py-4 font-semibold text-slate-700">
                    {fmtDecimal(item.tiempo_meses)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Tipo de empleo al egreso
        </h3>

        <div className="space-y-4">
          {tipoEmpleo.map((item, index) => (
            <SimpleBar
              key={`${item.label}-${index}`}
              label={item.label}
              value={item.value}
              color={item.color}
            />
          ))}
        </div>
      </div>
    </section>
  );
}