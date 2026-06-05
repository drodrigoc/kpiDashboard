import { useEffect, useMemo, useState } from "react";
import GroupedBars from "../../../components/dashboard/GroupedBars.jsx";

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function formatMoney(value) {
  return `$${toNumber(value).toLocaleString("es-SV", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

const emptyData = {
  investigacion: {
    ejecucion_financiera: {
      ejecucion_mensual_consolidada: [],
      totales: {
        asignado_total: 0,
        ejecutado_total: 0,
      },
    },
  },
};

export default function FinancieraInvestigacion() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/investigacion`);

        if (!res.ok) {
          throw new Error("No se pudieron cargar los datos financieros de investigación.");
        }

        const result = await res.json();

        if (!cancelled) {
          setData(result);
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

  const section =
    data?.investigacion?.ejecucion_financiera ??
    emptyData.investigacion.ejecucion_financiera;

  const ejecucionMensualList = Array.isArray(section?.ejecucion_mensual_consolidada)
    ? section.ejecucion_mensual_consolidada
    : [];

  const months = useMemo(
    () => ejecucionMensualList.map((item) => item?.mes || "-"),
    [ejecucionMensualList]
  );

  const assignedRow = useMemo(
    () => ejecucionMensualList.map((item) => toNumber(item?.asignado)),
    [ejecucionMensualList]
  );

  const executedRow = useMemo(
    () => ejecucionMensualList.map((item) => toNumber(item?.ejecutado)),
    [ejecucionMensualList]
  );

  const totalAsignadoBackend = toNumber(section?.totales?.asignado_total);
  const totalEjecutadoBackend = toNumber(section?.totales?.ejecutado_total);

  const totalAsignadoCalculado = assignedRow.reduce((a, b) => a + b, 0);
  const totalEjecutadoCalculado = executedRow.reduce((a, b) => a + b, 0);

  const totalAsignado = totalAsignadoBackend || totalAsignadoCalculado;
  const totalEjecutado = totalEjecutadoBackend || totalEjecutadoCalculado;

  if (loading) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600 font-semibold">Cargando datos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl bg-white border border-red-200 p-6 shadow-sm">
        <p className="text-red-700 font-semibold">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-lg font-extrabold text-slate-900">
          Ejecución mensual consolidada
        </div>
        <div className="text-sm text-slate-500">
          Presupuesto Institucional DI/CIDI/CITAM
        </div>

        <div className="mt-6">
          <GroupedBars
            data={ejecucionMensualList}
            showValues={true}
            valueFormatter={formatMoney}
          />
        </div>

        <div className="mt-6 rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="sticky left-0 bg-slate-50 z-10 text-left px-4 py-3 text-[11px] font-extrabold tracking-widest uppercase text-slate-500 border-r border-slate-100">
                    Tipo
                  </th>
                  {months.map((m, index) => (
                    <th
                      key={`${m}-${index}`}
                      className="text-center px-4 py-3 text-[11px] font-extrabold tracking-widest uppercase text-slate-500"
                    >
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="sticky left-0 bg-white z-10 px-4 py-4 border-r border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-slate-900">
                        Asignado
                      </span>
                    </div>
                  </td>
                  {assignedRow.map((v, i) => (
                    <td key={i} className="text-center px-4 py-4">
                      <span className="text-sm font-semibold text-slate-700">
                        {formatMoney(v)}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 bg-white z-10 px-4 py-4 border-r border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-slate-900">
                        Ejecutado
                      </span>
                    </div>
                  </td>
                  {executedRow.map((v, i) => (
                    <td key={i} className="text-center px-4 py-4">
                      <span className="text-sm font-semibold text-slate-700">
                        {formatMoney(v)}
                      </span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 border-t border-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-600">
              Total asignado:{" "}
              <span className="font-extrabold text-slate-900">
                {formatMoney(totalAsignado)}
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-600">
              Total ejecutado:{" "}
              <span className="font-extrabold text-slate-900">
                {formatMoney(totalEjecutado)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}