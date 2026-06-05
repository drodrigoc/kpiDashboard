import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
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
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export default function InvestigacionInternacionalizacion() {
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
          throw new Error("No se pudo cargar la información de investigación.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.investigacion ?? {});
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

  const distribucionProgramas = useMemo(() => {
    return data?.distribucion_programas?.segments ?? [];
  }, [data]);

  const participacionPorArea = useMemo(() => {
    return data?.participacion_por_area?.items ?? [];
  }, [data]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de investigación e internacionalización...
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
    <section data-view="InvestigacionInternacionalizacion" className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-black text-slate-900">
          Categoría 9 · Formación complementaria, investigación e internacionalización
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Participación estudiantil en programas complementarios, investigación y movilidad.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <CardKpi
          icon="🧩"
          title="Programas complementarios activos"
          value={fmtNumber(kpis.programas_activos_count)}
          subtitle="Oferta institucional"
        />

        <CardKpi
          icon="👥"
          title="% estudiantes participantes"
          value={`${Number(kpis.participacion_global_pct || 0)}%`}
          subtitle="Participación global"
        />

        <CardKpi
          icon="🔬"
          title="Investigación estudiantil"
          value={fmtNumber(kpis.participacion_investigacion_count)}
          subtitle="Participantes en investigación"
        />

        <CardKpi
          icon="🌎"
          title="Internacionalización"
          value={fmtNumber(kpis.participacion_internacionalizacion_count)}
          subtitle="Movilidad e intercambio"
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Distribución de programas complementarios
        </h3>

        <div className="space-y-4">
          {distribucionProgramas.map((item, index) => (
            <SimpleBar
              key={`${item.label}-${index}`}
              label={item.label}
              value={item.value}
              color={item.color}
            />
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Participación estudiantil por área
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Área</th>
                <th className="py-3 pr-4 font-bold">Estudiantes</th>
                <th className="py-3 font-bold">% participación</th>
              </tr>
            </thead>

            <tbody>
              {participacionPorArea.map((item, index) => (
                <tr
                  key={`${item.area}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.area}</td>

                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtNumber(item.estudiantes)}
                  </td>

                  <td className="py-4 font-extrabold text-slate-900">
                    {Number(item.participacion_pct || 0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}