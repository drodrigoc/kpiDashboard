import { useEffect, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";
import ProgressBar from "../../../components/dashboard/ProgressBar.jsx";
import {
  Users,
  Globe,
  Handshake,
  Wallet,
  FileText,
  BookOpen,
  TrendingUp,
} from "lucide-react";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtCurrency(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "$0";
  return `$${v.toLocaleString("en-US")}`;
}

function MiniMetricCard({ icon, title, value, subtitle, tone = "blue" }) {
  const iconBox =
    tone === "green"
      ? "bg-emerald-50 border-emerald-100 text-emerald-700"
      : tone === "purple"
      ? "bg-violet-50 border-violet-100 text-violet-700"
      : tone === "amber"
      ? "bg-amber-50 border-amber-100 text-amber-700"
      : "bg-blue-50 border-blue-100 text-blue-700";

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex items-start gap-4">
        <div className={`h-10 w-10 rounded-2xl border grid place-items-center ${iconBox}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-slate-400">
            {title}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{value}</div>
          <div className="mt-1 text-xs text-slate-500">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}

function RowItem({ label, right, rightTone = "slate" }) {
  const tone =
    rightTone === "blue"
      ? "bg-blue-50 text-blue-700 border-blue-100"
      : rightTone === "green"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : "bg-slate-50 text-slate-700 border-slate-100";

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-b-0">
      <div className="text-sm text-slate-600">{label}</div>
      <div className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${tone}`}>
        {right}
      </div>
    </div>
  );
}

function Chip({ children, active = false }) {
  return (
    <button
      className={[
        "px-4 py-2 rounded-xl text-xs font-extrabold border transition",
        active
          ? "bg-slate-900 text-white border-slate-900"
          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white",
      ].join(" ")}
      type="button"
    >
      {children}
    </button>
  );
}

const emptyData = {
  calidad: {
    internacionalizacion: {
      movilidad_participacion_estudiantil: {
        kpis: {
          movilizacion_estudiantes_count: 0,
          paises_activos_count: 0,
          acuerdos_activos_count: 0,
          presupuesto_asignado_usd: 0,
        },
        tipos_actividades_academicas: [],
      },
      planes_estadisticas: {
        planes_movilidad_aprobados_count: 0,
        equiparacion_estudios_casos_count: 0,
        reconocimiento_academico_efectividad_pct: 0,
      },
      socios_convenios: {
        socios_estrategicos_count: 0,
        convenios_count: 0,
        cartas_entendimiento_count: 0,
      },
      movilidad_funcionarios: [],
      conocimiento_recursos: {
        publicaciones_conjuntas_count: 0,
        redes_congresos_count: 0,
        intercambio_tecnologico_estado: "",
        uso_laboratorios_equipos_estado: "",
      },
    },
  },
};

export default function InternacionalizacionCalidad() {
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

  const d = data?.calidad?.internacionalizacion ?? {};
  const movilidad = d?.movilidad_participacion_estudiantil ?? {};
  const kpis = movilidad?.kpis ?? {};
  const tiposActividades = movilidad?.tipos_actividades_academicas ?? [];
  const planes = d?.planes_estadisticas ?? {};
  const socios = d?.socios_convenios ?? {};
  const movilidadFuncionarios = d?.movilidad_funcionarios ?? [];
  const conocimiento = d?.conocimiento_recursos ?? {};

  const metrics = [
    {
      icon: <TrendingUp className="h-5 w-5" />,
      title: "Movilización estudiantes",
      value: fmtNumber(kpis?.movilizacion_estudiantes_count),
      subtitle: "Entrantes y salientes registrados",
      tone: "blue",
    },
    {
      icon: <Globe className="h-5 w-5" />,
      title: "Países activos",
      value: fmtNumber(kpis?.paises_activos_count),
      subtitle: "Países visitados este periodo",
      tone: "green",
    },
    {
      icon: <Handshake className="h-5 w-5" />,
      title: "Acuerdos activos",
      value: fmtNumber(kpis?.acuerdos_activos_count),
      subtitle: "Instituciones asociadas",
      tone: "purple",
    },
    {
      icon: <Wallet className="h-5 w-5" />,
      title: "Presupuesto asignado",
      value: fmtCurrency(kpis?.presupuesto_asignado_usd),
      subtitle: "Inversión en movilidad",
      tone: "amber",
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
          INTERNACIONALIZACIÓN (Dimensiones 4 y 6)
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Estudiantes, Graduados y Vinculación Externa de la Universidad
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Panel
          className="xl:col-span-2"
          title="Movilidad y Participación Estudiantil"
          icon={<Users className="h-4 w-4" />}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metrics.map((m, i) => (
              <MiniMetricCard key={i} {...m} />
            ))}
          </div>

          <div className="mt-6">
            <div className="text-[11px] font-extrabold tracking-widest uppercase text-slate-400">
              Tipos de actividades académicas
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {tiposActividades.map((item, index) => (
                <Chip key={index} active={!!item.active}>
                  {item.label}
                </Chip>
              ))}
            </div>
          </div>
        </Panel>

        <Panel
          title="Planes y Estadísticas"
          icon={<FileText className="h-4 w-4" />}
        >
          <div className="-mt-1">
            <RowItem
              label="Planes de movilidad aprobados"
              right={fmtNumber(planes?.planes_movilidad_aprobados_count)}
              rightTone="blue"
            />
            <RowItem
              label="Equiparación de estudios"
              right={`${fmtNumber(planes?.equiparacion_estudios_casos_count)} casos`}
              rightTone="slate"
            />
            <RowItem
              label="Reconocimiento académico"
              right={`${fmtNumber(planes?.reconocimiento_academico_efectividad_pct)}% efect.`}
              rightTone="green"
            />
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Socios y Convenios" icon={<Handshake className="h-4 w-4" />}>
          <div className="grid grid-cols-1 gap-4">
            <MiniMetricCard
              icon={<Users className="h-5 w-5" />}
              title="Socios estratégicos"
              value={fmtNumber(socios?.socios_estrategicos_count)}
              subtitle="Alianzas registradas"
              tone="green"
            />

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <div className="text-[10px] font-extrabold tracking-widest uppercase text-slate-400">
                  Convenios
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  {fmtNumber(socios?.convenios_count)}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <div className="text-[10px] font-extrabold tracking-widest uppercase text-slate-400">
                  Cartas Entend.
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  {fmtNumber(socios?.cartas_entendimiento_count)}
                </div>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Movilidad de Funcionarios" icon={<TrendingUp className="h-4 w-4" />}>
          {movilidadFuncionarios.map((item, index) => (
            <ProgressBar
              key={index}
              label={item.label}
              left=""
              right={item.meta_label || ""}
              pct={Number(item.pct) || 0}
              tone="blue"
            />
          ))}
        </Panel>

        <Panel title="Conocimiento y Recursos" icon={<BookOpen className="h-4 w-4" />}>
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">Publicaciones conjuntas</div>
              <div className="text-sm font-extrabold text-slate-900">
                {fmtNumber(conocimiento?.publicaciones_conjuntas_count)}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">Redes y Congresos</div>
              <div className="text-sm font-extrabold text-slate-900">
                {fmtNumber(conocimiento?.redes_congresos_count)}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">Intercambio Tecnológico</div>
              <div className="text-sm font-extrabold text-emerald-700">
                {conocimiento?.intercambio_tecnologico_estado || "—"}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">Uso de Laboratorios/Equipos</div>
              <div className="text-sm font-extrabold text-violet-700">
                {conocimiento?.uso_laboratorios_equipos_estado || "—"}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}