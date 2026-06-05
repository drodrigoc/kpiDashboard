import { useEffect, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";

export default function RotacionTalentoHumano() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/talento`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información de rotación.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json);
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

  const d = data?.talento_humano?.rotacion ?? {};

  const plantaDocenteStats =
    d?.estadisticas_planta_docente?.tipo_contratacion ?? [];

  const gradosAcademicos =
    d?.estadisticas_planta_docente?.grados_academicos ?? [];

  const perfilSocio =
    d?.perfil_sociodemografico?.resumen ?? [];

  const personalDiscapacidad =
    d?.perfil_sociodemografico?.personal_discapacidad ?? [];

  const edadesDistribucion =
    d?.perfil_sociodemografico?.edades_distribucion ?? [];

  const ingresosMensuales =
    d?.movilidad_mensual?.ingresos ?? { total: 0, detalle: [] };

  const bajasMensuales =
    d?.movilidad_mensual?.bajas ?? { total: 0, detalle: [] };

  const desgloseFacultades =
    d?.desglose_nuevos_ingresos?.facultades ?? [];

  const desgloseDirecciones =
    d?.desglose_nuevos_ingresos?.direcciones ?? [];

  const desgloseUnidades =
    d?.desglose_nuevos_ingresos?.unidades ?? [];

  if (loading) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-700 font-semibold">Cargando datos...</p>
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
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Panel title="ESTADÍSTICAS PLANTA DOCENTE">
          <div className="space-y-6">
            {plantaDocenteStats.map((r, index) => (
              <KeyValueRow key={`${r.label}-${index}`} label={r.label} value={r.value} />
            ))}
          </div>

          <div className="mt-6 text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
            Grados académicos
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            {gradosAcademicos.map((g, index) => (
              <MiniStatBox key={`${g.label}-${index}`} label={g.label} value={g.value} />
            ))}
          </div>
        </Panel>

        <Panel title="PERFIL SOCIODEMOGRÁFICO">
          <div className="divide-y divide-slate-100">
            {perfilSocio.map((r, index) => (
              <div key={`${r.label}-${index}`} className="py-3">
                <KeyValueRow label={r.label} value={r.value} />
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
            <div className="text-[11px] font-extrabold tracking-wider text-blue-700 uppercase">
              PERSONAL CON DISCAPACIDAD
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-slate-900">
              {personalDiscapacidad.map((d, index) => (
                <div key={`${d.label}-${index}`} className="flex items-center gap-2">
                  <span className="text-slate-500">{d.label}:</span>
                  <span className="font-extrabold">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 text-xs text-slate-400">
            Edades:{" "}
            {edadesDistribucion.length
              ? edadesDistribucion
                  .map((e) => `${e.label} (${e.value})`)
                  .join(", ")
              : "Sin datos"}
          </div>
        </Panel>

        <Panel title="MOVILIDAD MENSUAL">
          <div className="space-y-6">
            <Callout
              tone="good"
              title="INGRESOS"
              total={ingresosMensuales.total ?? 0}
              bullets={(ingresosMensuales.detalle ?? []).map(
                (b) => `${b.value} ${b.label}`
              )}
            />

            <Callout
              tone="bad"
              title="BAJAS"
              total={bajasMensuales.total ?? 0}
              bullets={(bajasMensuales.detalle ?? []).map(
                (b) => `${b.value} ${b.label}`
              )}
            />
          </div>
        </Panel>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
          DESGLOSE DE NUEVOS INGRESOS (POR FACULTAD / DIRECCIÓN / UNIDAD)
        </div>

        <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
          <ListCard title="FACULTADES" rows={desgloseFacultades} />
          <ListCard title="DIRECCIONES" rows={desgloseDirecciones} />
          <ListCard title="UNIDADES" rows={desgloseUnidades} />
        </div>
      </div>
    </div>
  );
}

function KeyValueRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-sm text-slate-700">{label}</div>
      <div className="text-sm font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

function MiniStatBox({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-sm font-semibold text-slate-900">
        {label}: <span className="font-extrabold text-slate-900">{value}</span>
      </div>
    </div>
  );
}

function Callout({ tone = "good", title, total, bullets }) {
  const styles =
    tone === "good"
      ? {
          wrap: "border-emerald-100 bg-emerald-50/60",
          title: "text-emerald-700",
          total: "text-emerald-700",
          bullet: "text-emerald-700",
        }
      : {
          wrap: "border-rose-100 bg-rose-50/60",
          title: "text-rose-700",
          total: "text-rose-700",
          bullet: "text-rose-700",
        };

  return (
    <div className={`rounded-2xl border p-5 ${styles.wrap}`}>
      <div className="flex items-start justify-between">
        <div className={`text-xs font-extrabold tracking-wider uppercase ${styles.title}`}>
          {title}
        </div>
        <div className={`text-2xl font-black ${styles.total}`}>{total}</div>
      </div>

      {bullets?.length ? (
        <ul className="mt-3 space-y-1 text-xs">
          {bullets.map((b, idx) => (
            <li key={idx} className={`flex items-center gap-2 ${styles.bullet}`}>
              <span className="text-[10px]">●</span>
              <span className="font-semibold">{b}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ListCard({ title, rows = [] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
        {title}
      </div>

      <div className="mt-4 space-y-3">
        {rows.map((r, index) => (
          <div key={`${r.label}-${index}`} className="flex items-center justify-between">
            <div className="text-sm text-slate-800">{r.label}</div>
            <div className="text-sm font-extrabold text-slate-900">{r.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}