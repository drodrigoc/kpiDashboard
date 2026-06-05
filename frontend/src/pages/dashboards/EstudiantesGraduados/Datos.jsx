import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import ImpactCard from "../../../components/dashboard/ImpactCard.jsx";

function Panel({ title, icon, right, children, className = "" }) {
  return (
    <div className={`rounded-3xl bg-white border border-slate-200 p-6 shadow-sm ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <span className="text-slate-400">{icon}</span>}
          <div className="text-sm font-extrabold text-slate-900">{title}</div>
        </div>
        {right ? <div>{right}</div> : null}
      </div>

      <div className="mt-5">{children}</div>
    </div>
  );
}

function MiniStat({ value, label, tone = "blue" }) {
  const color =
    tone === "blue"
      ? "text-blue-600"
      : tone === "violet"
      ? "text-violet-600"
      : "text-emerald-600";

  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-100 px-6 py-5 text-center">
      <div className={`text-2xl font-extrabold ${color}`}>{value}</div>
      <div className="mt-1 text-[10px] font-extrabold tracking-widest uppercase text-slate-500">
        {label}
      </div>
    </div>
  );
}

function DesercionBlock({ icon, pct, title, subtitle, tone = "green" }) {
  const badge =
    tone === "green"
      ? "bg-emerald-50 text-emerald-600"
      : "bg-rose-50 text-rose-600";

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className={`h-14 w-14 rounded-full ${badge} grid place-items-center text-2xl`}>
        {icon}
      </div>
      <div className="mt-4 text-2xl font-extrabold text-slate-900">{pct}%</div>
      <div className="mt-1 text-xs font-bold text-slate-700">{title}</div>
      <div className="mt-1 text-[11px] text-slate-400">{subtitle}</div>
    </div>
  );
}

function CompanyRow({ initials, name, tag, tagTone = "blue" }) {
  const tagClass =
    tagTone === "blue"
      ? "bg-blue-50 text-blue-700"
      : "bg-emerald-50 text-emerald-700";

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-slate-100 grid place-items-center text-xs font-extrabold text-slate-600">
          {initials}
        </div>
        <div className="text-sm font-semibold text-slate-800">{name}</div>
      </div>
      <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${tagClass}`}>
        {tag}
      </span>
    </div>
  );
}

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

function fmtPct(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v}%`;
}

export default function Datos() {
    const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/estudiantes-graduados`);
        const json = await res.json();
        setDashboardData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // ✅ ESTE useMemo DEBE IR AQUÍ ARRIBA
  const companies = useMemo(() => {
    const datos = dashboardData?.estudiantes_graduados?.datos_generales ?? {};
    const items = datos?.pasantias_mentorias?.empresas_aliadas?.items;

    if (!Array.isArray(items)) return [];

    return items.map((item) => ({
      initials: item.initials ?? "",
      name: item.name ?? "",
      tag: item.tag ?? "",
      tagTone: item.tagTone ?? "blue",
    }));
  }, [dashboardData]);

  // ⛔ DESPUÉS vienen los returns
  if (loading) {
    return <div className="p-6">Cargando datos...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const datos = dashboardData?.estudiantes_graduados?.datos_generales ?? {};
  const kpis = datos?.kpis ?? {};

  const satisfaccion = Array.isArray(datos?.satisfaccion?.items)
    ? datos.satisfaccion.items
    : [];

  const seguimiento = Array.isArray(datos?.seguimiento_desercion?.segments)
    ? datos.seguimiento_desercion.segments
    : [];

  const pasantiasMentorias = datos?.pasantias_mentorias ?? {};
  const empresasAliadas = Array.isArray(pasantiasMentorias?.empresas_aliadas?.items)
    ? pasantiasMentorias.empresas_aliadas.items
    : [];

  const inscritosPorCiclo = datos?.inscritos_por_ciclo ?? {};
  const nuevoIngreso = inscritosPorCiclo?.nuevo_ingreso ?? {};
  const antiguoIngreso = inscritosPorCiclo?.antiguo_ingreso ?? {};

  const seguimientoA = seguimiento[0] ?? {
    label: "Con Seguimiento",
    value: 0,
  };

  const seguimientoB = seguimiento[1] ?? {
    label: "Sin Seguimiento",
    value: 0,
  };

  const npsNuevoIngreso =
    satisfaccion.find((item) =>
      String(item.label).toLowerCase().includes("nuevo")
    )?.value ?? 0;

  const npsActivos =
    satisfaccion.find((item) =>
      String(item.label).toLowerCase().includes("activo")
    )?.value ?? 0;

  const npsGraduados =
    satisfaccion.find((item) =>
      String(item.label).toLowerCase().includes("graduado")
    )?.value ?? 0;

  const serieNuevoIngreso = Array.isArray(nuevoIngreso?.values)
    ? nuevoIngreso.values
    : [0, 0, 0];

  const serieAntiguoIngreso = Array.isArray(antiguoIngreso?.values)
    ? antiguoIngreso.values
    : [0, 0, 0];

  const maxNuevo = Number(nuevoIngreso?.max) || 100;
  const maxAntiguo = Number(antiguoIngreso?.max) || 100;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Datos Generales Estudiante
        </h2>
        <p className="mt-1 text-slate-500">Monitoreo de indicadores clave</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <CardKpi
          icon="📈"
          title="NPS Global"
          value={fmtNumber(kpis.nps_global)}
          subtitle="Zona de Excelencia"
        />
        <CardKpi
          icon="⛔"
          title="Estudiantes en riesgo"
          value={fmtNumber(kpis.estudiantes_riesgo_count)}
          subtitle="Seguimiento activo"
        />
        <CardKpi
          icon="📄"
          title="Mallas irregulares"
          value={fmtPct(kpis.mallas_irregulares_pct)}
          subtitle="Del total inscritos"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Satisfacción por Segmento (NPS)">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MiniStat value={fmtNumber(npsNuevoIngreso)} label="Nuevo Ingreso" tone="blue" />
            <MiniStat value={fmtNumber(npsActivos)} label="Activos" tone="violet" />
            <MiniStat value={fmtNumber(npsGraduados)} label="Graduados" tone="green" />
          </div>
        </Panel>

        <Panel title="Seguimiento de Deserción">
          <div className="mt-2 grid grid-cols-3 items-center">
            <DesercionBlock
              icon="👤"
              pct={Number(seguimientoA.value) || 0}
              title={seguimientoA.label || "Con Seguimiento"}
              subtitle="Académico"
              tone="green"
            />
            <div className="h-20 w-px bg-slate-100 mx-auto" />
            <DesercionBlock
              icon="✖"
              pct={Number(seguimientoB.value) || 0}
              title={seguimientoB.label || "Sin Seguimiento"}
              subtitle="(Abandono)"
              tone="red"
            />
          </div>
        </Panel>
      </div>

      <Panel title="Pasantías y Mentorías" icon="🎓">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <CardKpi
            icon="🏢"
            title="Pasantes activos"
            value={fmtNumber(pasantiasMentorias.pasantes_activos_count)}
            subtitle="En empresas aliadas"
          />

          <CardKpi
            icon="💡"
            title="Mentores activos"
            value={fmtNumber(pasantiasMentorias.mentores_activos_count)}
            subtitle="Profesionales guía"
          />

          <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="text-[10px] font-extrabold tracking-widest uppercase text-slate-400">
              Empresas y lugares aliados
            </div>

            <div className="mt-4 max-h-[210px] overflow-auto pr-2">
              <div className="divide-y divide-slate-100">
                {companies.map((c) => (
                  <CompanyRow key={`${c.name}-${c.tag}`} {...c} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Inscritos por Ciclo (Nuevo vs Antiguo)">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ImpactCard
            title="Nuevo Ingreso (Pre-U, Equiv, Exon)"
            tone="blue"
            values={serieNuevoIngreso}
            min={0}
            max={maxNuevo}
          />
          <ImpactCard
            title="Antiguo Ingreso"
            tone="blue"
            values={serieAntiguoIngreso}
            min={0}
            max={maxAntiguo}
          />
        </div>
      </Panel>
    </div>
  );
}