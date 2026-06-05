import { useEffect, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";
import ProgressBar from "../../../components/dashboard/ProgressBar.jsx";

function fmtMoney(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "$0";
  return `$${n.toLocaleString("es-SV")}`;
}

function fmtPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0%";
  return `${n}%`;
}

export default function PresupuestoProyeccionSocial() {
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
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Ocurrió un error al cargar los datos.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const distribucion = data?.proyeccion_social?.presupuesto?.distribucion_recursos ?? [];
  const resumen = data?.proyeccion_social?.presupuesto?.resumen_financiero ?? {};

  if (loading) {
    return <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-600">Cargando datos...</div>;
  }

  if (error) {
    return <div className="bg-red-50 rounded-2xl border border-red-200 p-6 text-red-700">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Distribución de Recursos por Criterio">
          <div className="space-y-6">
            {distribucion.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm font-semibold text-slate-700 mb-2">
                  <span>{item?.criterio ?? "-"}</span>
                  <span>
                    {fmtMoney(item?.monto)} ({fmtPercent(item?.porcentaje)})
                  </span>
                </div>

                <ProgressBar value={Number(item?.porcentaje) || 0} color={item?.color || "blue"} />
              </div>
            ))}

            {!distribucion.length && (
              <div className="text-sm text-slate-400">
                No hay datos disponibles.
              </div>
            )}
          </div>
        </Panel>

        <Panel title="Resumen Financiero Anual">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-bold uppercase text-slate-400 mb-2">
                Inversión Total
              </div>

              <div className="text-3xl font-extrabold text-blue-600">
                {fmtMoney(resumen.inversion_total)}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-bold uppercase text-slate-400 mb-2">
                Pendiente
              </div>

              <div className="text-3xl font-extrabold text-amber-500">
                {fmtMoney(resumen.pendiente)}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}