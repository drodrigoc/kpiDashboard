import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function StatusPill({ status }) {
  const s = (status || "").toLowerCase();

  let cls = "bg-slate-50 text-slate-600 border-slate-200";
  let text = status || "-";

  if (s === "vigente") {
    cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
    text = "Vigente";
  } else if (s === "vencido") {
    cls = "bg-rose-50 text-rose-700 border-rose-200";
    text = "Vencido";
  } else if (s === "por vencer") {
    cls = "bg-amber-50 text-amber-700 border-amber-200";
    text = "Por vencer";
  }

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-extrabold ${cls}`}>
      {text}
    </span>
  );
}

function TypeCell({ type }) {
  const t = (type || "").toLowerCase();

  const map = {
    nacional: { cls: "text-slate-700", icon: "🏛️" },
    internacional: { cls: "text-slate-700", icon: "🌐" },
  };

  const c = map[t] || { cls: "text-slate-700", icon: "•" };

  return (
    <div className={`inline-flex items-center gap-2 text-sm font-semibold ${c.cls}`}>
      <span className="opacity-80">{c.icon}</span>
      {type || "-"}
    </div>
  );
}

function ConveniosTable({
  rows = [],
  columns = {
    institucion: "Institución",
    tipo: "Tipo",
    vencimiento: "Vencimiento",
    estado: "Estado",
  },
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      <div className="hidden md:grid grid-cols-12 bg-slate-50 px-5 py-3 text-[11px] font-extrabold tracking-widest text-slate-500 uppercase">
        <div className="col-span-6">{columns.institucion}</div>
        <div className="col-span-3">{columns.tipo}</div>
        <div className="col-span-2">{columns.vencimiento}</div>
        <div className="col-span-1 text-right">{columns.estado}</div>
      </div>

      <div className="divide-y divide-slate-100 bg-white">
        {rows.map((r, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-12 px-5 py-5 items-start md:items-center gap-3 md:gap-0"
          >
            <div className="md:col-span-6">
              <div className="text-sm font-extrabold text-slate-900">
                {r.institucion}
              </div>
            </div>

            <div className="md:col-span-3">
              <TypeCell type={r.tipo} />
            </div>

            <div className="md:col-span-2">
              <div className="text-sm font-semibold text-slate-700">
                {r.vencimiento || "-"}
              </div>
            </div>

            <div className="md:col-span-1 md:text-right">
              <StatusPill status={r.estado} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const emptyData = {
  investigacion: {
    convenios: {
      kpis: {
        total_convenios: 0,
        vigentes: 0,
        internacionales: 0,
        actividades_activas: 0,
      },
      registro_instituciones_contraparte: [],
    },
  },
};

export default function ConveniosView() {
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
          throw new Error("No se pudieron cargar los datos de convenios.");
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
    data?.investigacion?.convenios ?? emptyData.investigacion.convenios;

  const kpis = section?.kpis ?? {};
  const conveniosList = Array.isArray(section?.registro_instituciones_contraparte)
    ? section.registro_instituciones_contraparte
    : [];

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
          icon="🤝"
          title="Total convenios"
          subtitle="Registro general"
          value={toNumber(kpis.total_convenios)}
        />
        <CardKpi
          icon="✅"
          title="Vigentes"
          subtitle="Convenios activos"
          value={toNumber(kpis.vigentes)}
        />
        <CardKpi
          icon="🌐"
          title="Internacionales"
          subtitle="Alcance global"
          value={toNumber(kpis.internacionales)}
        />
        <CardKpi
          icon="⚡"
          title="Actividades activas"
          subtitle="Vinculación"
          value={toNumber(kpis.actividades_activas)}
        />
      </div>

      {/* Tabla */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-lg font-extrabold text-slate-900">
          Registro de instituciones contraparte
        </div>
        <div className="text-sm text-slate-500">
          Seguimiento de convenios y vencimientos
        </div>

        <div className="mt-4 max-h-[250px] overflow-y-auto">
          <ConveniosTable rows={conveniosList} />
        </div>
      </div>
    </div>
  );
}