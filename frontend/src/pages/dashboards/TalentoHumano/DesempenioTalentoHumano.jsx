import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

export default function DesempenioTalentoHumano() {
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
          throw new Error("No se pudo cargar la información de desempeño.");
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

  const d = data?.talento_humano?.desempenio ?? {};
  const bars = d?.distribucion_desempenio ?? [];
  const valorPromedio = Number(d?.calificacion_promedio_institucional ?? 0);
  const kpis = d?.kpis ?? {};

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
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
            DISTRIBUCIÓN DE DESEMPEÑO
          </div>

          <div className="mt-4 space-y-5">
            {bars.map((b, index) => (
              <BarRow
                key={`${b.label}-${index}`}
                label={b.label}
                pct={b.pct}
                color={b.color}
              />
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-100 p-4">
            <div className="text-center text-l font-extrabold tracking-wider text-slate-400 uppercase">
              CALIFICACIÓN PROMEDIO INSTITUCIONAL
            </div>

            <div className="mt-4 flex items-end justify-center gap-2">
              <span className="text-3xl font-extrabold text-black-400 pb-2">
                {valorPromedio}
              </span>
              <span className="text-3xl font-extrabold text-black-400 pb-2">
                / 5.0
              </span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-1 space-y-3">
          <CardKpi
            icon="📈"
            title="Aumento salarial anual"
            value={`${Number(kpis.aumento_salarial_anual_pct ?? 0)}%`}
            subtitle=""
          />
          <CardKpi
            icon="💵"
            title="Salario promedio"
            value={`$${Number(kpis.salario_promedio_usd ?? 0)}`}
            subtitle=""
          />
        </div>
      </div>
    </div>
  );
}

function BarRow({ label, pct, color }) {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-extrabold text-slate-900">{label}</span>
        <span className="text-sm font-extrabold text-slate-900">{safePct}%</span>
      </div>

      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${color || "bg-blue-600"}`}
          style={{ width: `${safePct}%` }}
        />
      </div>
    </div>
  );
}