import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import ProgressBar from "../../../components/dashboard/ProgressBar.jsx";

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function StatusPill({ status }) {
  const s = (status || "").toLowerCase();

  let cls = "bg-slate-50 text-slate-600 border-slate-200";
  let text = status || "-";

  if (s === "publicado") {
    cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
    text = "Publicado";
  } else if (s === "en proceso") {
    cls = "bg-blue-50 text-blue-700 border-blue-200";
    text = "En proceso";
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-extrabold ${cls}`}
    >
      {text}
    </span>
  );
}

function MiniKpi({ label, value, tone = "blue" }) {
  const toneMap = {
    blue: "bg-blue-50 border-blue-100 text-blue-700",
    purple: "bg-violet-50 border-violet-100 text-violet-700",
    cyan: "bg-cyan-50 border-cyan-100 text-cyan-700",
    green: "bg-emerald-50 border-emerald-100 text-emerald-700",
  };

  const box = toneMap[tone] || toneMap.blue;

  return (
    <div className={`rounded-2xl border ${box} px-6 py-5`}>
      <div className="text-[10px] font-extrabold tracking-widest uppercase opacity-80">
        {label}
      </div>
      <div className="mt-2 text-3xl font-extrabold">{value}</div>
    </div>
  );
}

function IssueRow({ title, meta, status, pct, tone }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-base font-extrabold text-slate-900">{title}</div>
          <div className="mt-1 text-sm text-slate-500">{meta}</div>
        </div>
        <StatusPill status={status} />
      </div>

      <div className="mt-4">
        <ProgressBar
          label=""
          left=""
          right=""
          pct={toNumber(pct)}
          tone={tone}
        />
      </div>
    </div>
  );
}

const emptyData = {
  investigacion: {
    revista_integracion: {
      kpis: {
        numeros_publicados: 0,
        articulos_en_revision: 0,
        dias_para_cierre: 0,
      },
      seguimiento_editorial_anual: [],
      kpis_calidad_editorial: [],
    },
  },
};

export default function RevistaView() {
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
          throw new Error("No se pudieron cargar los datos de la revista.");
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
    data?.investigacion?.revista_integracion ??
    emptyData.investigacion.revista_integracion;

  const kpis = section?.kpis ?? {};
  const seguimientoEditorialList = Array.isArray(section?.seguimiento_editorial_anual)
    ? section.seguimiento_editorial_anual
    : [];
  const calidadEditorialKpiList = Array.isArray(section?.kpis_calidad_editorial)
    ? section.kpis_calidad_editorial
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
      {/* KPIs superiores */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <CardKpi
          icon="📚"
          title="Números publicados"
          subtitle="Revista Integración"
          value={toNumber(kpis.numeros_publicados)}
        />
        <CardKpi
          icon="📝"
          title="Artículos en revisión"
          subtitle="Flujo editorial"
          value={toNumber(kpis.articulos_en_revision)}
        />
        <CardKpi
          icon="⏳"
          title="Días para cierre"
          subtitle="Edición actual"
          value={toNumber(kpis.dias_para_cierre)}
        />
      </div>

      {/* Paneles inferiores */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Seguimiento editorial */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Seguimiento editorial anual
          </div>
          <div className="text-sm text-slate-500">
            Estado de números planificados
          </div>

          <div className="mt-4 max-h-[230px] overflow-y-auto space-y-4">
            {seguimientoEditorialList.map((it, idx) => (
              <IssueRow
                key={idx}
                title={it?.title || "-"}
                meta={it?.meta || "-"}
                status={it?.status || "-"}
                pct={it?.pct}
                tone={it?.tone || "blue"}
              />
            ))}
          </div>
        </div>

        {/* KPIs de calidad editorial */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            KPIs de calidad editorial
          </div>
          <div className="text-sm text-slate-500">
            Métricas de impacto OJS
          </div>

          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-5">
            {calidadEditorialKpiList.map((k, idx) => (
              <MiniKpi
                key={idx}
                label={k?.label || "-"}
                value={k?.value || "-"}
                tone={k?.tone || "blue"}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}