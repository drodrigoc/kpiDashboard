import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import ProjectsTable from "../../../components/dashboard/ProjectsTable.jsx";

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function formatMoney(value) {
  return "$" + toNumber(value).toLocaleString("es-SV", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

const emptyData = {
  investigacion: {
    investigacion: {
      kpis: {
        inversion_ejecutada: 0,
        tasa_finalizacion_pct: 0,
        meta_productos: 0,
      },
      proyectos_institucionales: [],
    },
  },
};

export default function InvestigacionView() {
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
          throw new Error("No se pudieron cargar los datos de investigación.");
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
    data?.investigacion?.investigacion ?? emptyData.investigacion.investigacion;

  const kpis = section?.kpis ?? {};
  const proyectos = Array.isArray(section?.proyectos_institucionales)
    ? section.proyectos_institucionales
    : [];

  const proyectosInstitucionalesList = proyectos.map((item) => ({
    proyecto: item?.proyecto || "",
    unidad: item?.unidad || "",
    investigador: item?.investigador || "",
    estado: item?.estado || "",
    presupuestoGastado: formatMoney(item?.presupuesto_gastado),
  }));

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
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <CardKpi
          icon="💳"
          title="Inversión ejecutada"
          subtitle="En Proyectos"
          value={formatMoney(kpis.inversion_ejecutada)}
        />
        <CardKpi
          icon="✅"
          title="Tasa de finalización"
          subtitle="Cierre de proyectos"
          value={`${toNumber(kpis.tasa_finalizacion_pct)}%`}
        />
        <CardKpi
          icon="🧩"
          title="Meta de productos"
          subtitle="Entregables planificados"
          value={toNumber(kpis.meta_productos)}
        />
      </div>

      {/* Tabla */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-lg font-extrabold text-slate-900">
          Seguimiento de proyectos institucionales
        </div>
        <div className="text-sm text-slate-500">
          Registro y monitoreo de inversión ejecutada
        </div>

        <div className="max-h-[225px] overflow-y-auto">
          <ProjectsTable rows={proyectosInstitucionalesList} />
        </div>
      </div>
    </div>
  );
}