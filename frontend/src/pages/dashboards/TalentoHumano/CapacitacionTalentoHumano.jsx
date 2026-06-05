import { useEffect, useMemo, useState } from "react";
import ComplianceChart from "../../../components/dashboard/ComplianceChart.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

export default function CapacitacionTalentoHumano() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/talento`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de capacitación.");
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

  const d = data?.talento_humano?.capacitacion ?? {};
  const cumplimientoMensual = d?.cumplimiento_mensual ?? [];
  const recursos = d?.registro_formacion_continua ?? [];

  const minCumplimiento = useMemo(() => {
    if (!cumplimientoMensual.length) return 0;
    return Math.min(...cumplimientoMensual.map((item) => Number(item.value) || 0));
  }, [cumplimientoMensual]);

  if (loading) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-700 font-semibold">Cargando datos...</p>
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
      <div className="grid grid-cols-1 xl:grid-cols-6 gap-6">
        <div className="xl:col-span-4 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="xl:col-span-2">
            <ComplianceChart
              title="Evolución de eficiencia"
              minValue={0}
              maxValue={100}
              dataMensual={cumplimientoMensual}
            />
          </div>

        </div>

        <div className="xl:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Registro de formación continua
          </div>

          <div className="mt-6 space-y-3">
            {recursos.map((r, idx) => {
              const toneClass =
                r.tone === "danger"
                  ? "text-red-600"
                  : "text-slate-900";

              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-4 flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="text-slate-900">{r.label}</div>
                  </div>

                  <div className={`font-bold ${toneClass}`}>
                    {fmtNumber(r.value)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}