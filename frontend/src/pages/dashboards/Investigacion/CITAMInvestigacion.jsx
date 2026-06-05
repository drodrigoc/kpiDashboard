import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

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

function Money({ value, emphasize = false }) {
  const cls = emphasize
    ? "text-sm font-extrabold text-orange-600"
    : "text-sm font-extrabold text-slate-900";

  return <span className={cls}>{value}</span>;
}

function CitamProjectsTable({
  rows = [],
  columns = {
    proyecto: "Proyecto",
    tipo: "Tipo",
    asignado: "Asignado",
    ejecutado: "Ejecutado",
  },
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      <div className="hidden md:grid grid-cols-12 bg-slate-50 px-5 py-3 text-[11px] font-extrabold tracking-widest text-slate-500 uppercase">
        <div className="col-span-6">{columns.proyecto}</div>
        <div className="col-span-2">{columns.tipo}</div>
        <div className="col-span-2 text-right">{columns.asignado}</div>
        <div className="col-span-2 text-right">{columns.ejecutado}</div>
      </div>

      <div className="divide-y divide-slate-100 bg-white">
        {rows.map((r, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-12 px-5 py-5 items-start md:items-center gap-3 md:gap-0"
          >
            <div className="md:col-span-6">
              <div className="text-sm font-extrabold text-slate-900">
                {r.proyecto}
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="text-sm font-semibold text-slate-700">
                {r.tipo}
              </div>
            </div>

            <div className="md:col-span-2 md:text-right">
              <Money value={r.asignado} />
            </div>

            <div className="md:col-span-2 md:text-right">
              <Money value={r.ejecutado} emphasize />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const emptyData = {
  investigacion: {
    citam: {
      kpis: {
        proyectos: 0,
        transferencias: 0,
        beneficiarios: 0,
        ejecucion_mensual_pct: 0,
      },
      monitoreo_proyectos_aplicados_experimentales: [],
    },
  },
};

export default function CitamView() {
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
          throw new Error("No se pudieron cargar los datos de CITAM.");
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

  const section = data?.investigacion?.citam ?? emptyData.investigacion.citam;
  const kpis = section?.kpis ?? {};
  const monitoreo = Array.isArray(section?.monitoreo_proyectos_aplicados_experimentales)
    ? section.monitoreo_proyectos_aplicados_experimentales
    : [];

  const citamMonitoreoList = monitoreo.map((item) => ({
    proyecto: item?.proyecto || "",
    tipo: item?.tipo || "",
    asignado: formatMoney(item?.asignado),
    ejecutado: formatMoney(item?.ejecutado),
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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🧪"
          title="Proyectos"
          subtitle="Aplicados y experimentales"
          value={toNumber(kpis.proyectos)}
        />
        <CardKpi
          icon="⚡"
          title="Transferencias"
          subtitle="Tecnología / prototipos"
          value={toNumber(kpis.transferencias)}
        />
        <CardKpi
          icon="👥"
          title="Beneficiarios"
          subtitle="Impacto reportado"
          value={toNumber(kpis.beneficiarios)}
        />
        <CardKpi
          icon="📈"
          title="Ejecución mensual"
          subtitle="Avance del periodo"
          value={`${toNumber(kpis.ejecucion_mensual_pct)}%`}
        />
      </div>

      {/* Monitoreo */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-lg font-extrabold text-slate-900">
          Monitoreo de proyectos aplicados y experimentales
        </div>

        <div className="mt-4 max-h-[225px] overflow-y-auto">
          <CitamProjectsTable rows={citamMonitoreoList} />
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}