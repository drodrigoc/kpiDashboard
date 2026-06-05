import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function CumplimientoEstrategico({ data = [] }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="text-sm font-bold tracking-wide text-slate-700 uppercase">
          Cumplimiento Estratégico
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-slate-500 uppercase text-xs">
            <tr>
              <th className="text-left px-6 py-3 font-semibold">
                Indicador crítico
              </th>
              <th className="text-left px-6 py-3 font-semibold">
                Asociación
              </th>
              <th className="text-left px-6 py-3 font-semibold">
                Estado
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {data.map((item, index) => {
              const estado = String(item?.estado ?? "").toUpperCase();
              const isCumple = estado === "CUMPLE";

              return (
                <tr key={index}>
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {item?.indicador ?? "-"}
                  </td>

                  <td className="px-6 py-4">
                    <span className="px-3 py-1 text-xs font-semibold rounded-md bg-blue-100 text-blue-700">
                      {item?.asociacion ?? "-"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                        isCumple
                          ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                          : "bg-amber-100 text-amber-700 border-amber-300"
                      }`}
                    >
                      {estado || "-"}
                    </span>
                  </td>
                </tr>
              );
            })}

            {!data.length && (
              <tr>
                <td colSpan="3" className="px-6 py-6 text-center text-slate-400">
                  No hay datos disponibles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function fmtNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("es-SV");
}

function fmtPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0%";
  return `${n}%`;
}

export default function OverviewProyeccion() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/proyeccion`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de proyección.");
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

  const d = data?.proyeccion_social?.overview ?? {};
  const kpis = d?.kpis ?? {};
  const cumplimientoEstrategicoData = d?.cumplimiento_estrategico ?? [];

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-600">
        Cargando datos...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-2xl border border-red-200 p-6 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🔬"
          title="Estudiantes participantes"
          value={fmtNumber(kpis.estudiantes_participantes)}
        />

        <CardKpi
          icon="💰"
          title="Ejecución presup."
          value={fmtPercent(kpis.ejecucion_presupuesto_pct)}
        />

        <CardKpi
          icon="📚"
          title="Satisfacción beneficiarios"
          value={fmtPercent(kpis.satisfaccion_beneficiarios_pct)}
        />

        <CardKpi
          icon="🤝"
          title="Convenios activos"
          value={fmtNumber(kpis.convenios_activos)}
        />
      </div>

      <CumplimientoEstrategico data={cumplimientoEstrategicoData} />
    </div>
  );
}