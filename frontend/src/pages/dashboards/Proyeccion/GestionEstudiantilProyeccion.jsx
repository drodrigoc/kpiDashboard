import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function fmtNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("es-SV");
}

export default function GestionEstudiantilProyeccion() {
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

  const kpis = data?.proyeccion_social?.gestion_estudiantil?.kpis ?? {};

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
          icon="👩‍🎓"
          title="IND 7.1.1 Estudiantes en programas/proyectos de proyección social"
          subtitle="Participación estudiantil"
          value={fmtNumber(kpis.estudiantes_proyeccion)}
        />

        <CardKpi
          icon="🤝"
          title="IND 7.1.2 Beneficiarios externos de actividades de proyección social"
          subtitle="Impacto social directo"
          value={fmtNumber(kpis.beneficiarios_externos)}
        />

        <CardKpi
          icon="📝"
          title="IND 7.1.3 Testimonios de beneficiarios y destinatarios"
          subtitle="Registro de impacto"
          value={fmtNumber(kpis.testimonios_beneficiarios)}
        />

        <CardKpi
          icon="🏅"
          title="IND 7.1.4 Testimonios de estudiantes líderes en proyección social"
          subtitle="Liderazgo estudiantil"
          value={fmtNumber(kpis.testimonios_estudiantes)}
        />

        <CardKpi
          icon="📄"
          title="IND 7.1.5 Convenios con organizaciones externas"
          subtitle="Vinculación comunal y social"
          value={fmtNumber(kpis.convenios_vinculacion)}
        />

        <CardKpi
          icon="📌"
          title="IND 7.1.6 Actividades comunales realizadas"
          subtitle="Acciones en convenios de vinculación"
          value={fmtNumber(kpis.actividades_comunitarias)}
        />
      </div>
    </div>
  );
}