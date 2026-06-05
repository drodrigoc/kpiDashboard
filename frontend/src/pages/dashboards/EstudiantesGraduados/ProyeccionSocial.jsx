import { useEffect, useState } from "react";
import ProgramCard from "../../../components/dashboard/ProgramCard.jsx";
import ImpactCard from "../../../components/dashboard/ImpactCard.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtMoney(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "$0";
  return `$${v.toLocaleString("es-SV")}`;
}

function toNum(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? v : fallback;
}

export default function ProyeccionSocial() {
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
          throw new Error("No se pudo cargar la información de proyección social.");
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

  const d = dashboardData?.estudiantes_graduados?.proyeccion_social ?? {};
  const programas = d?.programas ?? {};
  const nexus = programas?.nexus ?? {};
  const usoverde = programas?.usoverde ?? {};
  const impacto = Array.isArray(d?.charts?.impacto_comparativo)
      ? d.charts.impacto_comparativo
      : [];


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Proyectos de Proyección Social
        </h2>
        <p className="mt-1 text-slate-500">Monitoreo de indicadores clave</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProgramCard
          title="Nexus Universitario"
          icon="🔗"
          tone="blue"
          watermark="⚭"
          stats={[
            {
              value: fmtNumber(nexus.instituciones_visitadas_count),
              label: "Instituciones visitadas",
            },
            {
              value: fmtNumber(nexus.estudiantes_beneficiados_count),
              label: "Estudiantes beneficiados",
            },
          ]}
          progressLabel="Gastos en Promoción"
          progressLeft={`Ejecutado: ${fmtMoney(nexus.ejecutado_usd)}`}
          progressRight={`Presupuesto: ${fmtMoney(nexus.presupuesto_usd)}`}
          progressPct={toNum(nexus.ejecucion_pct)}
        />

        <ProgramCard
          title="USOVerde"
          icon="🌿"
          tone="green"
          watermark="♣"
          stats={[
            {
              value: fmtNumber(usoverde.comunidades_atendidas_count),
              label: "Comunidades atendidas",
            },
            {
              value: fmtNumber(usoverde.personas_beneficiadas_count),
              label: "Personas beneficiadas",
            },
          ]}
          progressLabel="Inversión del Proyecto"
          progressLeft={`Ejecutado: ${fmtMoney(usoverde.ejecutado_usd)}`}
          progressRight={`Presupuesto: ${fmtMoney(usoverde.presupuesto_usd)}`}
          progressPct={toNum(usoverde.ejecucion_pct)}
        />
      </div>

      <div>
        <div className="text-sm font-extrabold text-slate-900">
          Comparativo Anual del Impacto
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {impacto.map((item) => (
            <ImpactCard
              key={item.label}
              title={item.label}
              tone={item.label.includes("USOVerde") ? "green" : "blue"}
              max={item.max ?? 100}
              values={Array.isArray(item.values) ? item.values : [0, 0, 0]}
            />
          ))}
        </div>
      </div>
    </div>
  );
}