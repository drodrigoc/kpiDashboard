import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function fmtNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("es-SV");
}

export default function ConveniosProyeccionSocial() {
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

  const kpis = data?.proyeccion_social?.convenios?.kpis ?? {};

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
          icon="🤝"
          title="Vínculo comunidad–estudiante"
          subtitle="Convenios con organizaciones externas"
          value={fmtNumber(kpis.convenios_organizaciones_externas)}
        />

        <CardKpi
          icon="🏘️"
          title="Marco de convenios vigentes"
          subtitle="Actividades comunales realizadas"
          value={fmtNumber(kpis.actividades_comunales)}
        />

        <CardKpi
          icon="🌍"
          title="Solución a problemas sociales"
          subtitle="Convenios nacionales / internacionales"
          value={fmtNumber(kpis.convenios_nacionales_internacionales)}
        />

        <CardKpi
          icon="🏛️"
          title="ONGs, públicas e internacionales"
          subtitle="Instituciones con relación de trabajo"
          value={fmtNumber(kpis.instituciones_relacion_trabajo)}
        />
      </div>
    </div>
  );
}