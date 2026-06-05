import { useEffect, useMemo, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import ImpactCard from "../../../components/dashboard/ImpactCard.jsx";
import SimpleTable from "../../../components/dashboard/SimpleTable.jsx";
import AlertCard from "../../../components/dashboard/AlertCard.jsx";
import Donut from "../../../components/dashboard/Donut.jsx";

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

function fmtHours(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0h";
  return `${v}h`;
}

function Panel({ title, icon = "•", children, className = "" }) {
  return (
    <div
      className={`rounded-3xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col h-full ${className}`}
    >
      <div className="flex items-center gap-2">
        <div className="text-slate-400">{icon}</div>
        <div className="text-sm font-extrabold text-slate-900">{title}</div>
      </div>

      <div className="mt-5 flex-1">{children}</div>
    </div>
  );
}

function MeterRow({ label, valuePct, tone = "blue" }) {
  const bar = tone === "blue" ? "bg-blue-600" : "bg-slate-400";

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-bold text-slate-600">
        <span>{label}</span>
        <span className="text-slate-900">{valuePct}%</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full ${bar} rounded-full`}
          style={{ width: `${valuePct}%` }}
        />
      </div>
    </div>
  );
}

function TopList({ items = [] }) {
  return (
    <div className="space-y-3">
      {items.map((it, idx) => (
        <div
          key={`${it.name}-${idx}`}
          className="flex items-center justify-between text-sm"
        >
          <span className="text-slate-700">{it.name}</span>
          <span className="min-w-[44px] text-center rounded-lg bg-slate-50 border border-slate-100 px-2 py-1 text-xs font-extrabold text-slate-700">
            {fmtNumber(it.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChannelRow({ icon, title, subtitle, pct, tone = "blue" }) {
  const badge =
    tone === "blue"
      ? "bg-blue-50 text-blue-600"
      : tone === "purple"
      ? "bg-violet-50 text-violet-600"
      : tone === "green"
      ? "bg-emerald-50 text-emerald-600"
      : "bg-amber-50 text-amber-600";

  const bar =
    tone === "blue"
      ? "bg-blue-600"
      : tone === "purple"
      ? "bg-violet-600"
      : tone === "green"
      ? "bg-emerald-600"
      : "bg-amber-600";

  return (
    <div className="flex gap-4">
      <div className={`h-10 w-10 rounded-2xl ${badge} grid place-items-center text-lg`}>
        {icon}
      </div>

      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="text-sm font-extrabold text-slate-900">{title}</div>
          <div className="text-sm font-extrabold text-slate-900">{pct}%</div>
        </div>

        <div className="mt-1 text-xs text-slate-400">{subtitle}</div>

        <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full ${bar} rounded-full`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function BulletRow({ color = "bg-emerald-500", label, pct }) {
  return (
    <div className="flex flex-1 items-center justify-between text-sm py-4">
      <div className="flex items-center gap-3">
        <span className={`h-2 w-2 rounded-full ${color}`} />
        <span className="text-slate-700 font-medium">{label}</span>
      </div>

      <span className="font-extrabold text-slate-900">{pct}%</span>
    </div>
  );
}

export default function Admision() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/estudiantes-graduados`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de admisión.");
        }

        const json = await res.json();
        setDashboardData(json);
      } catch (err) {
        setError(err.message || "Error al cargar los datos.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const YEARS = ["2024", "2025", "2026"];

  const comparativoEntries = useMemo(() => {
    const comparativos =
      dashboardData?.estudiantes_graduados?.admision?.comparativos ?? {};

    return [
      comparativos.nuevo_ingreso_total,
      comparativos.preuniversitario,
      comparativos.exoneraciones,
      comparativos.equivalencias,
      comparativos.reingresos,
    ].filter(Boolean);
  }, [dashboardData]);

  if (loading) {
    return <div className="p-6">Cargando datos...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const d = dashboardData?.estudiantes_graduados?.admision ?? {};
  const kpis = d?.kpis ?? {};
  const tablaCarreras = d?.tabla_carreras ?? {};
  const alertas = Array.isArray(d?.alertas?.items) ? d.alertas.items : [];
  const procedencia = d?.procedencia ?? {};
  const procedenciaSegments = Array.isArray(procedencia?.segments)
    ? procedencia.segments
    : [];
  const topInstituciones = Array.isArray(procedencia?.top_instituciones?.items)
    ? procedencia.top_instituciones.items
    : [];
  const canales = Array.isArray(d?.canales_captacion?.items)
    ? d.canales_captacion.items
    : [];
  const residencia = Array.isArray(d?.residencia?.items) ? d.residencia.items : [];
  const condicionLaboral = d?.condicion_laboral ?? {};
  const laboralSegments = Array.isArray(condicionLaboral?.segments)
  ? condicionLaboral.segments
  : [];

  const publicos = procedenciaSegments.find((s) => s.label === "Públicos")?.value ?? 0;
  const privados = procedenciaSegments.find((s) => s.label === "Privados")?.value ?? 0;
  const otros = procedenciaSegments.find((s) => s.label === "Otros")?.value ?? 0;

  const alertItems = alertas.map((item) => ({
    tone:
      item.tone === "danger"
        ? "red"
        : item.tone === "warning"
        ? "amber"
        : item.tone === "good"
        ? "green"
        : "blue",
    title: item.label ?? "Alerta",
    left: "Admisión",
    right: item.value ?? "",
  }));



  const donutTotal =
    condicionLaboral?.total ??
    `${laboralSegments.reduce((acc, item) => acc + (Number(item.value) || 0), 0)}%`;

    

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Procesos de Admisión
        </h2>
        <p className="mt-1 text-slate-500">Monitoreo de indicadores clave</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="📖"
          title="Preuniversitario"
          value={fmtNumber(kpis.preuniversitario_inscritos_count)}
          subtitle="Total Inscritos 2026"
        />
        <CardKpi
          icon="👥"
          title="Reingresos"
          value={fmtNumber(kpis.reingresos_count)}
          subtitle="Estudiantes retornando"
        />
        <CardKpi
          icon="⏱️"
          title="Tiempo respuesta"
          value={fmtHours(kpis.tiempo_respuesta_horas)}
          subtitle="Proceso de admisión"
        />
        <CardKpi
          icon="⛔"
          title="Deserción ingreso"
          value={fmtPct(kpis.desercion_ingreso_pct)}
          subtitle="Reprobados/Retirados"
        />
      </div>

      <div>
        <div className="flex items-center gap-3">
          <div className="text-sm font-extrabold text-slate-900">
            Comparativo Histórico de Ingresos
          </div>
          <span className="text-[11px] font-bold text-slate-400 bg-white border border-slate-200 px-3 py-1 rounded-full">
            Análisis Anual
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-6">
          {comparativoEntries.map((item, index) => (
            <ImpactCard
              key={`${item.title}-${index}`}
              title={item.title ?? `Comparativo ${index + 1}`}
              tone={
                String(item.title).toLowerCase().includes("exoneraciones")
                  ? "green"
                  : "blue"
              }
              values={Array.isArray(item.values) ? item.values : [0, 0, 0]}
              labels={YEARS}
              min={0}
              max={item.max ?? 100}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <SimpleTable
            title={tablaCarreras.title ?? "Gestión Académica por Carrera"}
            rightLink={{ label: "Ver reporte completo", onClick: () => {} }}
            columns={
              Array.isArray(tablaCarreras.columns)
                ? tablaCarreras.columns
                : ["Carrera", "Pre-U", "Exonerados", "Equivalencias", "Reingresos"]
            }
            rows={Array.isArray(tablaCarreras.rows) ? tablaCarreras.rows : []}
          />
        </div>

        <AlertCard
          title="Vulnerabilidad Detectada"
          items={alertItems}
        />
      </div>

      <Panel
        title={procedencia.title ?? "Instituciones de Procedencia"}
        icon="🏠"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
              Por sector
            </div>

            <div className="mt-4 space-y-4">
              <MeterRow label="Institutos Públicos" valuePct={publicos} tone="blue" />
              <MeterRow label="Colegios Privados" valuePct={privados} tone="blue" />
              <MeterRow label="Extranjeros/Otros" valuePct={otros} tone="slate" />
            </div>
          </div>

          <div>
            <div className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
              Top 5 instituciones
            </div>

            <div className="mt-4">
              <TopList items={topInstituciones} />
            </div>
          </div>
        </div>
      </Panel>

      <Panel
        title={d?.canales_captacion?.title ?? "Canales de Captación"}
        icon="📣"
      >
        <div className="space-y-6">
          {canales.map((item, index) => (
            <ChannelRow
              key={`${item.title}-${index}`}
              icon={item.icon ?? "🔗"}
              title={item.title ?? "Canal"}
              subtitle={item.subtitle ?? ""}
              pct={Number(item.pct) || 0}
              tone={item.tone ?? "blue"}
            />
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel
          title={d?.residencia?.title ?? "Lugar de Residencia"}
          className="min-h-[220px]"
          icon="📍"
        >
          <div className="flex flex-col h-full divide-y divide-slate-100">
            {residencia.map((item, index) => (
              <BulletRow
                key={`${item.label}-${index}`}
                color={item.color ?? "bg-emerald-500"}
                label={item.label ?? "Residencia"}
                pct={Number(item.pct) || 0}
              />
            ))}
          </div>
        </Panel>

        <Panel
          title={condicionLaboral.title ?? "Condición Laboral"}
          icon="💼"
        >
          <div className="grid place-items-center">
            <div className="w-full max-w-xs">
              <Donut total={donutTotal} segments={laboralSegments} />

              <div className="mt-8 space-y-3">
                {laboralSegments.map((seg, index) => (
                  <div
                    key={`${seg.label}-${index}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-500">{seg.label}</span>
                    <span
                      className="font-extrabold"
                      style={{ color: seg.color || "#2563eb" }}
                    >
                      {fmtNumber(seg.value)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}