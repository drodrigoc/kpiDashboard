import { useEffect, useMemo, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

function ProgressBarWithMax({
  current = 0,
  max = 100,
  color = "bg-emerald-500",
  suffix = "",
}) {
  const c = Number(current) || 0;
  const m = Math.max(0, Number(max) || 0);
  const pct = m > 0 ? Math.max(0, Math.min(100, (c / m) * 100)) : 0;

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-600">
        <span className="tabular-nums">
          {fmtNumber(c)}
          {suffix}
        </span>
        <span className="tabular-nums text-slate-500">
          {fmtNumber(m)}
          {suffix}
        </span>
      </div>

      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function MetricBarCard({
  title,
  valueRight,
  subtitle,
  current,
  max,
  color,
  suffix = "",
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-extrabold text-slate-700">{title}</div>
          {subtitle && <div className="mt-1 text-sm text-slate-500">{subtitle}</div>}
        </div>

        {valueRight !== undefined && valueRight !== null && (
          <div className="shrink-0 tabular-nums text-sm font-black text-slate-900">
            {valueRight}
          </div>
        )}
      </div>

      <ProgressBarWithMax
        current={current}
        max={max}
        color={color}
        suffix={suffix}
      />
    </div>
  );
}

export default function EstudiantesIngresoMatriculaCapacidad() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchAcademica() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(API_URL);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de estudiantes.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.estudiantes ?? {});
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Error al conectar con la API de académica.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAcademica();

    return () => {
      cancelled = true;
    };
  }, []);

  const kpis = data?.kpis ?? {};
  const ingreso = data?.ingreso ?? {};
  const movimientos = data?.movimientos ?? {};
  const asesorias = data?.asesorias ?? {};

  const totalEstudiantesActivos = Number(kpis.total_estudiantes_activos_count || 0);
  const nuevoIngreso = Number(kpis.nuevo_ingreso_count || 0);
  const nuevoIngresoPct =
    totalEstudiantesActivos > 0
      ? ((nuevoIngreso / totalEstudiantesActivos) * 100).toFixed(1)
      : "0.0";

  const antiguos = Number(ingreso.antiguos_count || 0);
  const nuevos = Number(ingreso.nuevos_count || 0);
  const totalIngresoMax = antiguos + nuevos;

  const ingresoCapacidadCarrera = useMemo(() => {
    return data?.ingreso_capacidad_carrera?.items ?? [];
  }, [data]);

  const resumenEjecutivo = useMemo(() => {
    return [
      {
        indicador: "Total estudiantes activos",
        valor: fmtNumber(kpis.total_estudiantes_activos_count),
        nota: "Conteo global",
      },
      {
        indicador: "Nuevo ingreso",
        valor: fmtNumber(kpis.nuevo_ingreso_count),
        nota: "Conteo ciclo",
      },
      {
        indicador: "Ingreso especial",
        valor: fmtNumber(ingreso.especial_count),
        nota: "Conteo ciclo",
      },
      {
        indicador: "Equivalencias/absorción",
        valor: fmtNumber(kpis.equivalencias_absorcion_count),
        nota: "Conteo ciclo",
      },
      {
        indicador: "Retiros de asignaturas",
        valor: fmtNumber(movimientos.retiros_asignaturas_count),
        nota: "Recuento ciclo",
      },
      {
        indicador: "Retiros de carrera",
        valor: fmtNumber(movimientos.retiros_carrera_count),
        nota: "Recuento ciclo",
      },
      {
        indicador: "Cambio/absorción",
        valor: fmtNumber(movimientos.cambio_absorcion_count),
        nota: "Recuento ciclo",
      },
      {
        indicador: "Uso de capacidad",
        valor: `${Number(kpis.uso_capacidad_pct || 0)}%`,
        nota: "Activos / capacidad",
      },
      {
        indicador: "Asesorías atendidas",
        valor: fmtNumber(asesorias.realizadas_count),
        nota: "Atención",
      },
      {
        indicador: "Asesorías solicitadas",
        valor: fmtNumber(asesorias.solicitadas_max),
        nota: "Demanda",
      },
      {
        indicador: "Tasa de atención",
        valor: `${Number(asesorias.tasa_atencion_pct || 0)}%`,
        nota: "Atendidas / solicitadas",
      },
    ];
  }, [kpis, ingreso, movimientos, asesorias]);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos de estudiantes...
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-red-50 border border-red-200 p-6 shadow-sm">
          <p className="font-semibold text-red-700">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      data-view="EstudiantesIngresoMatriculaCapacidad"
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <CardKpi
          icon="👥"
          title="Total estudiantes"
          value={fmtNumber(totalEstudiantesActivos)}
          subtitle="Total universidad"
        />

        <CardKpi
          icon="➕"
          title="Nuevo ingreso"
          value={fmtNumber(nuevoIngreso)}
          subtitle={`${nuevoIngresoPct}% del total`}
        />

        <CardKpi
          icon="🔄"
          title="Equivalencias/absorción"
          value={fmtNumber(kpis.equivalencias_absorcion_count)}
          subtitle="Recuento ciclo"
        />

        <CardKpi
          icon="🏢"
          title="Uso de capacidad"
          value={`${Number(kpis.uso_capacidad_pct || 0)}%`}
          subtitle="Activos / capacidad"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel title="Tipo de ingreso" icon="🧾">
          <div className="mb-4 text-sm text-slate-500">Distribución</div>

          <div className="space-y-4">
            <MetricBarCard
              title="Antiguo vs nuevo"
              valueRight={`${
                totalIngresoMax > 0 ? Math.round((antiguos / totalIngresoMax) * 100) : 0
              }% / ${
                totalIngresoMax > 0 ? Math.round((nuevos / totalIngresoMax) * 100) : 0
              }%`}
              subtitle="Antiguo + Nuevo"
              current={nuevos}
              max={totalIngresoMax}
              color="bg-sky-500"
            />

            <MetricBarCard
              title="Especial / Equiv-Abs"
              valueRight={`${fmtNumber(ingreso.especial_count)} / ${fmtNumber(
                kpis.equivalencias_absorcion_count
              )}`}
              subtitle="Especial + Equiv/Abs"
              current={ingreso.especial_count}
              max={kpis.equivalencias_absorcion_count}
              color="bg-violet-500"
            />
          </div>
        </Panel>

        <Panel title="Movimientos del ciclo" icon="📈">
          <div className="mb-4 text-sm text-slate-500">Retiros y cambios</div>

          <div className="space-y-4">
            <MetricBarCard
              title="Retiros de asignaturas"
              valueRight={fmtNumber(movimientos.retiros_asignaturas_count)}
              subtitle="Recuento ciclo"
              current={movimientos.retiros_asignaturas_count}
              max={800}
              color="bg-sky-500"
            />

            <MetricBarCard
              title="Retiros de carrera"
              valueRight={fmtNumber(movimientos.retiros_carrera_count)}
              subtitle="Recuento ciclo"
              current={movimientos.retiros_carrera_count}
              max={800}
              color="bg-slate-500"
            />

            <MetricBarCard
              title="Cambio / absorción"
              valueRight={fmtNumber(movimientos.cambio_absorcion_count)}
              subtitle="Recuento ciclo"
              current={movimientos.cambio_absorcion_count}
              max={800}
              color="bg-emerald-500"
            />
          </div>
        </Panel>

        <Panel title="Asesorías de ingreso" icon="💬">
          <div className="mb-4 text-sm text-slate-500">Atención a aspirantes</div>

          <div className="space-y-4">
            <MetricBarCard
              title="Asesorías realizadas"
              valueRight={fmtNumber(asesorias.realizadas_count)}
              subtitle="Atendidas / solicitadas"
              current={asesorias.realizadas_count}
              max={asesorias.solicitadas_max}
              color="bg-sky-500"
            />

            <MetricBarCard
              title="Tasa de atención"
              valueRight={`${Number(asesorias.tasa_atencion_pct || 0)}%`}
              subtitle="Atendidos / solicitantes"
              current={asesorias.tasa_atencion_pct}
              max={100}
              color="bg-emerald-500"
              suffix="%"
            />

            <MetricBarCard
              title="Activos / Capacidad"
              valueRight={`${Number(kpis.uso_capacidad_pct || 0)}%`}
              subtitle="Saturación global"
              current={kpis.uso_capacidad_pct}
              max={100}
              color="bg-emerald-500"
              suffix="%"
            />
          </div>
        </Panel>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">
              Ingreso y capacidad por carrera
            </h3>
            <p className="text-sm text-slate-500">
              Para planificación de cupos, horarios y secciones.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Carrera</th>
                <th className="py-3 pr-4 font-bold">Nuevo ing.</th>
                <th className="py-3 pr-4 font-bold">Capacidad</th>
                <th className="py-3 font-bold">Uso %</th>
              </tr>
            </thead>

            <tbody>
              {ingresoCapacidadCarrera.map((item, index) => (
                <tr
                  key={`${item.carrera}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.carrera}</td>
                  <td className="py-4 pr-4 font-semibold text-slate-700">
                    {fmtNumber(item.nuevo_ingreso)}
                  </td>
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {fmtNumber(item.capacidad)}
                  </td>
                  <td className="py-4 font-extrabold text-slate-900">
                    {Number(item.ocupacion_pct || 0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">
              Resumen ejecutivo
            </h3>
            <p className="text-sm text-slate-500">
              Indicadores clave de la categoría 4.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 pr-4 font-bold">Indicador</th>
                <th className="py-3 pr-4 font-bold">Valor</th>
                <th className="py-3 font-bold">Nota</th>
              </tr>
            </thead>

            <tbody>
              {resumenEjecutivo.map((item, index) => (
                <tr
                  key={`${item.indicador}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-4 pr-4 text-slate-700">{item.indicador}</td>
                  <td className="py-4 pr-4 font-extrabold text-slate-900">
                    {item.valor}
                  </td>
                  <td className="py-4 text-slate-600">{item.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}