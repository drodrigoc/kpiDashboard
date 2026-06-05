import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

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

export default function TransparenciaProyeccionSocial() {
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

  const kpis = data?.proyeccion_social?.transparencia?.kpis ?? {};

  if (loading) {
    return <div className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-600">Cargando datos...</div>;
  }

  if (error) {
    return <div className="bg-red-50 rounded-2xl border border-red-200 p-6 text-red-700">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <CardKpi
          icon="📊"
          title="IND 7.2.1 Programas activos de proyección social"
          subtitle="Programas institucionales"
          value={fmtNumber(kpis.programas_proyeccion)}
        />

        <CardKpi
          icon="📋"
          title="IND 7.2.2 Actividades desarrolladas por programas"
          subtitle="Ejecución de programas"
          value={fmtNumber(kpis.actividades_programas)}
        />

        <CardKpi
          icon="📈"
          title="IND 7.2.3 Actividades por cada programa"
          subtitle="Promedio de ejecución"
          value={fmtNumber(kpis.actividades_por_programa)}
        />

        <CardKpi
          icon="👥"
          title="IND 7.2.4 Beneficiarios de programas de proyección social"
          subtitle="Impacto comunitario"
          value={fmtNumber(kpis.beneficiarios_programas)}
        />

        <CardKpi
          icon="📊"
          title="IND 7.2.5 Beneficiarios por cada programa"
          subtitle="Promedio de alcance"
          value={fmtNumber(kpis.beneficiarios_por_programa)}
        />

        <CardKpi
          icon="🤝"
          title="IND 7.2.6 Convenios nacionales o internacionales"
          subtitle="Alianzas para impacto social"
          value={fmtNumber(kpis.convenios_sociales)}
        />

        <CardKpi
          icon="👨‍🏫"
          title="IND 7.2.7 Docentes participantes en proyección social"
          subtitle="Participación docente"
          value={fmtNumber(kpis.docentes_participantes)}
        />

        <CardKpi
          icon="🔬"
          title="IND 7.2.8 Investigadores participantes"
          subtitle="Participación investigativa"
          value={fmtNumber(kpis.investigadores_participantes)}
        />

        <CardKpi
          icon="😊"
          title="IND 7.2.9 Satisfacción de población beneficiaria"
          subtitle="Porcentaje de satisfacción"
          value={fmtPercent(kpis.satisfaccion_beneficiarios_pct)}
        />

        <CardKpi
          icon="📢"
          title="IND 7.2.10 Actividades de divulgación académica y social"
          subtitle="Comunicación institucional"
          value={fmtNumber(kpis.actividades_divulgacion)}
        />

        <CardKpi
          icon="📊"
          title="IND 7.2.11 Indicador de impacto de programas"
          subtitle="Evaluación institucional"
          value={fmtNumber(kpis.indicador_impacto)}
        />

        <CardKpi
          icon="📰"
          title="IND 7.2.12 Recursos de comunicación de proyección social"
          subtitle="Difusión institucional"
          value={fmtNumber(kpis.recursos_comunicacion)}
        />

        <CardKpi
          icon="⭐"
          title="IND 7.2.13 Satisfacción de usuarios de medios y servicios"
          subtitle="Percepción institucional"
          value={fmtPercent(kpis.satisfaccion_usuarios_pct)}
        />

        <CardKpi
          icon="💬"
          title="IND 7.2.14 Participaciones en foros e iniciativas públicas"
          subtitle="Participación pública"
          value={fmtNumber(kpis.participaciones_foros)}
        />

        <CardKpi
          icon="🏛️"
          title="IND 7.2.15 Instituciones con relación de trabajo"
          subtitle="ONGs y entidades públicas"
          value={fmtNumber(kpis.instituciones_relacionadas)}
        />

        <CardKpi
          icon="📝"
          title="IND 7.2.16 Publicaciones en rotativos locales o nacionales"
          subtitle="Contribución de opinión"
          value={fmtNumber(kpis.publicaciones_opinion)}
        />
      </div>
    </div>
  );
}