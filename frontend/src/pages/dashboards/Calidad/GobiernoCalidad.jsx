import { useEffect, useState } from "react";
import KpiCard from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import {
  Landmark,
  BadgeCheck,
  Users,
  Wallet,
  Scale,
  MessageSquareText,
} from "lucide-react";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtPercent(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v}%`;
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="text-[10px] font-extrabold tracking-widest uppercase text-slate-400">
        {label}
      </div>
      <div className="mt-2 text-2xl font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

function InlineBar({ label, pct, right, colorClass = "bg-emerald-600" }) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between">
        <div className="text-xs font-bold text-slate-600">{label}</div>
        <div className="text-xs font-extrabold text-slate-900">{right}</div>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${colorClass}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

function HighlightRow({ title, subtitle, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex items-center justify-between">
      <div>
        <div className="text-sm font-extrabold text-slate-900">{title}</div>
        <div className="text-xs text-slate-500">{subtitle}</div>
      </div>
      <div className="text-2xl font-extrabold text-blue-700">{value}</div>
    </div>
  );
}

const emptyData = {
  calidad: {
    gobierno_liderazgo: {
      kpis: {
        avance_plan_estrategico_pct: 0,
        finanzas_auditadas: "",
        finanzas_auditadas_periodo: "",
        clima_organizacional_pct: 0,
        solvencia_economica_razon: 0,
      },
      normativa_autorregulacion: {
        normativas_vigentes_count: 0,
        consultas_comunidad_count: 0,
        auditorias_externas_count: 0,
        evaluacion_desempeno: [],
      },
      satisfaccion_grupos_interes: {
        grupos: [],
        comunicacion_institucional: {
          percepcion_transparencia_rendicion_cuentas_pct: 0,
        },
      },
    },
  },
};

export default function GobiernoCalidad() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/calidad`);
        if (!res.ok) {
          throw new Error("No se pudo cargar la información de calidad.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Error al cargar los datos.");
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

  const d = data?.calidad?.gobierno_liderazgo ?? {};
  const kpis = d?.kpis ?? {};
  const normativa = d?.normativa_autorregulacion ?? {};
  const satisfaccion = d?.satisfaccion_grupos_interes ?? {};

  const topKpis = [
    {
      icon: <Landmark className="h-5 w-5" />,
      title: "Avance plan estratégico",
      value: fmtPercent(kpis?.avance_plan_estrategico_pct),
      subtitle: "Cumplimiento consolidado",
      delta: null,
      deltaType: "up",
    },
    {
      icon: <BadgeCheck className="h-5 w-5" />,
      title: "Finanzas auditadas",
      value: kpis?.finanzas_auditadas || "—",
      subtitle: kpis?.finanzas_auditadas_periodo ? `(${kpis.finanzas_auditadas_periodo})` : "",
      delta: null,
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: "Clima organizacional",
      value: fmtPercent(kpis?.clima_organizacional_pct),
      subtitle: "Satisfac.",
      delta: null,
      deltaType: "up",
    },
    {
      icon: <Wallet className="h-5 w-5" />,
      title: "Solvencia económica",
      value: kpis?.solvencia_economica_razon ?? 0,
      subtitle: "Razón",
      delta: null,
      deltaType: "up",
    },
  ];

  if (loading) {
    return <div className="text-slate-600 font-semibold">Cargando datos...</div>;
  }

  if (error) {
    return <div className="text-red-600 font-semibold">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
          GOBIERNO, LIDERAZGO Y ADM. FINANCIERA
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Normativa, transparencia, autorregulación y gestión de talento
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {topKpis.map((k, i) => (
          <KpiCard key={i} {...k} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel
          title="Normativa y Autorregulación"
          icon={<Scale className="h-4 w-4" />}
        >
          <div className="space-y-4">
            <HighlightRow
              title="Normativas Vigentes"
              subtitle="Actualizadas al periodo actual"
              value={fmtNumber(normativa?.normativas_vigentes_count)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MiniStat
                label="Consultas comunidad"
                value={fmtNumber(normativa?.consultas_comunidad_count)}
              />
              <MiniStat
                label="Auditorías externas"
                value={fmtNumber(normativa?.auditorias_externas_count)}
              />
            </div>

            <div className="pt-2">
              <div className="text-[11px] font-extrabold tracking-widest uppercase text-slate-400">
                Evaluación de desempeño
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {(normativa?.evaluacion_desempeno ?? []).map((item, index) => (
                  <InlineBar
                    key={index}
                    label={item.label}
                    pct={item.pct}
                    right=""
                    colorClass={index === 0 ? "bg-violet-600" : "bg-blue-600"}
                  />
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          title="Satisfacción de Grupos de Interés"
          icon={<MessageSquareText className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {(satisfaccion?.grupos ?? []).map((item, index) => (
              <InlineBar
                key={index}
                label={item.label}
                pct={item.pct}
                right={fmtPercent(item.pct)}
                colorClass={item.label === "Administrativos" ? "bg-blue-600" : "bg-emerald-600"}
              />
            ))}

            <div className="mt-6 rounded-2xl border border-violet-100 bg-violet-50 p-4">
              <div className="text-[10px] font-extrabold tracking-widest uppercase text-violet-700">
                Comunicación institucional
              </div>
              <div className="mt-1 text-sm text-slate-700">
                La percepción de transparencia y rendición de cuentas alcanzó un{" "}
                <span className="font-extrabold text-slate-900">
                  {fmtPercent(
                    satisfaccion?.comunicacion_institucional
                      ?.percepcion_transparencia_rendicion_cuentas_pct
                  )}
                </span>{" "}
                este semestre.
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}