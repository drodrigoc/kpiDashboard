import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtPct(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v}%`;
}

function AlumniBars({ data = [] }) {
  if (!data.length) return null;

  const ordered = [...data];
  const maxValue = Math.max(...ordered.map((d) => Number(d.value) || 0)) || 1;

  return (
    <div className="mt-8">
      <div className="flex items-end gap-6 h-48">
        {ordered.map((item) => {
          const value = Number(item.value) || 0;
          const pct = (value / maxValue) * 100;

          return (
            <div key={item.label} className="flex-1 flex flex-col items-center">
              <div className="mb-3 text-sm font-extrabold text-slate-700">
                {fmtNumber(value)}
              </div>

              <div className="w-full h-40 rounded-2xl bg-slate-100 flex items-end overflow-hidden">
                <div
                  className="w-full rounded-2xl bg-blue-500 transition-all duration-500"
                  style={{ height: `${Math.max(6, pct)}%` }}
                />
              </div>

              <div className="mt-3 text-xs font-bold text-indigo-700">
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Graduados() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/estudiantes-graduados`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de graduados.");
        }

        const json = await res.json();
        setDashboardData(json);
      } catch (err) {
        setError(err.message || "Error al cargar los datos.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <div className="p-6">Cargando datos...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const d = dashboardData?.estudiantes_graduados?.graduados ?? {};
  const kpis = d?.kpis ?? {};
  const asistencia = Array.isArray(d?.charts?.asistencia_alumni_trimestral)
    ? d.charts.asistencia_alumni_trimestral
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Graduados y Egresados
        </h2>
        <p className="mt-1 text-slate-500">Monitoreo de indicadores clave</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <CardKpi
          icon="🎓"
          title="Graduados"
          value={fmtNumber(kpis.graduados_count)}
          subtitle="Último ciclo"
        />
        <CardKpi
          icon="👥"
          title="Egresados"
          value={fmtNumber(kpis.egresados_count)}
          subtitle="Pendientes de tesis/horas"
        />
        <CardKpi
          icon="💼"
          title="Empleabilidad"
          value={fmtPct(kpis.empleabilidad_pct)}
          subtitle="Trabajando en su área"
        />
        <CardKpi
          icon="🤝"
          title="Participación Alumni"
          value={fmtNumber(kpis.participacion_alumni_eventos_count)}
          subtitle="Asistentes a eventos"
        />
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-base font-extrabold text-slate-900">
          Asistencia a Eventos Alumni
        </div>

        <AlumniBars data={asistencia} />
      </div>
    </div>
  );
}