import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

export default function PlantaDocente() {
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
          throw new Error("No se pudo cargar la información de planta docente.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.planta_docente ?? {});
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

  const docentesTiempoCompleto = Number(kpis.docentes_tiempo_completo_count || 0);
  const docentesHoraClase = Number(kpis.docentes_hora_clase_count || 0);
  const totalDocentes =
    Number(kpis.total_docentes_count || 0) ||
    docentesTiempoCompleto + docentesHoraClase;

  const docentesPorFacultad = useMemo(() => {
    return data?.docentes_por_facultad?.items ?? [];
  }, [data]);

  const generoDocente = useMemo(() => {
    const items = data?.genero_docente?.items ?? [];

    return items.map((item) => ({
      ...item,
      porcentaje:
        totalDocentes > 0
          ? `${Math.round((Number(item.cantidad || 0) / totalDocentes) * 100)}%`
          : "0%",
    }));
  }, [data, totalDocentes]);

  const resumenEjecutivo = useMemo(() => {
    return data?.resumen_ejecutivo?.items ?? [];
  }, [data]);

  const pctDtc =
    totalDocentes > 0
      ? Math.round((docentesTiempoCompleto / totalDocentes) * 100)
      : 0;

  const pctDhc =
    totalDocentes > 0
      ? Math.round((docentesHoraClase / totalDocentes) * 100)
      : 0;

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de planta docente...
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
    <section data-view="PlantaDocente" className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-black text-slate-900">
          Planta docente
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Distribución de docentes por tipo de contratación, facultad y género.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <CardKpi
          icon="👨‍🏫"
          title="Total de docentes"
          value={(fmtNumber(docentesTiempoCompleto+docentesHoraClase))}
          subtitle="DTC + DHC"
        />

        <CardKpi
          icon="🏛️"
          title="Docentes tiempo completo"
          value={fmtNumber(docentesTiempoCompleto)}
          subtitle="DTC"
        />

        <CardKpi
          icon="🕒"
          title="Docentes hora clase"
          value={fmtNumber(docentesHoraClase)}
          subtitle="DHC"
        />

      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4">
          <h3 className="text-lg font-extrabold text-slate-800">
            Planta docente por facultad
          </h3>

          <p className="text-sm text-slate-500">
            Recuento de docentes tiempo completo y hora clase por unidad académica.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Facultad</th>
                <th className="py-3 pr-4 text-right font-bold">
                  Tiempo completo
                </th>
                <th className="py-3 pr-4 text-right font-bold">
                  Hora clase
                </th>
                <th className="py-3 text-right font-bold">Total</th>
              </tr>
            </thead>

            <tbody>
              {docentesPorFacultad.map((item, index) => (
                <tr
                  key={`${item.facultad}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">
                    {item.facultad}
                  </td>

                  <td className="py-4 pr-4 text-right font-extrabold text-slate-900">
                    {fmtNumber(item.tiempo_completo)}
                  </td>

                  <td className="py-4 pr-4 text-right font-semibold text-slate-700">
                    {fmtNumber(item.hora_clase)}
                  </td>

                  <td className="py-4 text-right font-extrabold text-slate-900">
                    {fmtNumber(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="mb-4">
            <h3 className="text-lg font-extrabold text-slate-800">
              Recuento por género
            </h3>

            <p className="text-sm text-slate-500">
              Distribución general de docentes por género.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-3 pr-4 font-bold">Género</th>
                  <th className="py-3 pr-4 text-right font-bold">Cantidad</th>
                  <th className="py-3 text-right font-bold">Porcentaje</th>
                </tr>
              </thead>

              <tbody>
                {generoDocente.map((item, index) => (
                  <tr
                    key={`${item.genero}-${index}`}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <td className="py-4 pr-4 text-slate-700">
                      {item.genero}
                    </td>

                    <td className="py-4 pr-4 text-right font-extrabold text-slate-900">
                      {fmtNumber(item.cantidad)}
                    </td>

                    <td className="py-4 text-right font-semibold text-slate-700">
                      {item.porcentaje}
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
              Indicadores principales de planta docente.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-3 pr-4 font-bold">Indicador</th>
                  <th className="py-3 pr-4 text-right font-bold">Valor</th>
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

                    <td className="py-4 pr-4 text-right font-extrabold text-slate-900">
                      {fmtNumber(item.valor)}
                    </td>

                    <td className="py-4 text-slate-600">{item.nota}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}