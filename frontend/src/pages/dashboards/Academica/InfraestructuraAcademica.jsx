import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

export default function InfraestructuraUsoEspacios() {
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
          throw new Error("No se pudo cargar la información de infraestructura.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.infraestructura ?? {});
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

  const dias = data?.concurrencia_aulas?.dias ?? [
    "Lun",
    "Mar",
    "Mié",
    "Jue",
    "Vie",
    "Sáb",
    "Dom",
  ];

  const concurrenciaAulas = useMemo(() => {
    return data?.concurrencia_aulas?.items ?? [];
  }, [data]);

  const usoEspacios = useMemo(() => {
    return data?.uso_espacios?.items ?? [];
  }, [data]);

  const totalEspacios = useMemo(() => {
    return usoEspacios.reduce((acc, item) => acc + Number(item.cantidad || 0), 0);
  }, [usoEspacios]);

  const aulasUsadas = useMemo(() => {
    const maxAulas = concurrenciaAulas.flatMap((item) => item.aulas ?? []);
    return maxAulas.length ? Math.max(...maxAulas.map(Number)) : 0;
  }, [concurrenciaAulas]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de infraestructura...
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
    <section data-view="InfraestructuraUsoEspacios" className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-black text-slate-900">
          Categoría 10 · Infraestructura y uso de espacios
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Uso de espacios y capacidad instalada.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <CardKpi
          icon="🏫"
          title="Aulas estándar"
          value={fmtNumber(kpis.aulas_estandar_count)}
          subtitle="Espacios académicos"
        />

        <CardKpi
          icon="🧪"
          title="Laboratorios"
          value={fmtNumber(kpis.laboratorios_count)}
          subtitle="Espacios especializados"
        />

        <CardKpi
          icon="📊"
          title="% ocupación promedio"
          value={`${Number(kpis.ocupacion_promedio_pct || 0)}%`}
          subtitle="Promedio general"
        />

        <CardKpi
          icon="🚪"
          title="Aulas usadas / total"
          value={`${fmtNumber(aulasUsadas)} / ${fmtNumber(totalEspacios)}`}
          subtitle={`${fmtNumber(kpis.horas_uso_total)} horas de uso`}
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Concurrencia de personas y aulas usadas día × franja
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Franja</th>
                <th className="py-3 pr-4 font-bold">Tipo</th>
                {dias.map((dia) => (
                  <th key={dia} className="py-3 pr-4 text-right font-bold">
                    {dia}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {concurrenciaAulas.flatMap((item) => [
                <tr
                  key={`${item.franja}-personas`}
                  className="border-b border-slate-100 bg-sky-50/40"
                >
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {item.franja}
                  </td>

                  <td className="py-4 pr-4 text-slate-700">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-sky-400" />
                    Personas
                  </td>

                  {(item.personas ?? []).map((valor, index) => (
                    <td
                      key={`${item.franja}-personas-${index}`}
                      className="py-4 pr-4 text-right font-extrabold text-sky-600"
                    >
                      {fmtNumber(valor)}
                    </td>
                  ))}
                </tr>,

                <tr
                  key={`${item.franja}-aulas`}
                  className="border-b border-slate-100 last:border-b-0 bg-emerald-50/30"
                >
                  <td className="py-4 pr-4" />

                  <td className="py-4 pr-4 text-slate-700">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                    Aulas
                  </td>

                  {(item.aulas ?? []).map((valor, index) => (
                    <td
                      key={`${item.franja}-aulas-${index}`}
                      className="py-4 pr-4 text-right font-extrabold text-emerald-600"
                    >
                      {fmtNumber(valor)}
                    </td>
                  ))}
                </tr>,
              ])}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-extrabold text-slate-800">
          Uso de espacios por tipo
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Espacio</th>
                <th className="py-3 pr-4 text-right font-bold">Cantidad</th>
                <th className="py-3 pr-4 text-right font-bold">
                  Ocupación prom. %
                </th>
                <th className="py-3 text-right font-bold">
                  Horas usadas semana
                </th>
              </tr>
            </thead>

            <tbody>
              {usoEspacios.map((item, index) => (
                <tr
                  key={`${item.espacio}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.espacio}</td>

                  <td className="py-4 pr-4 text-right font-semibold text-slate-700">
                    {fmtNumber(item.cantidad)}
                  </td>

                  <td className="py-4 pr-4 text-right font-extrabold text-slate-900">
                    {Number(item.ocupacion_pct || 0)}%
                  </td>

                  <td className="py-4 text-right font-semibold text-slate-700">
                    {fmtNumber(item.horas)}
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