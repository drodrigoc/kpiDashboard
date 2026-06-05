// OverviewAcademica.jsx
import { useEffect, useMemo, useState } from "react";
import Panel from "../../../components/dashboard/Panel.jsx";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("es-SV");
}

function TableProgress({ pct = 0, tone = "green" }) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const bar = tone === "blue" ? "bg-blue-600" : "bg-emerald-600";

  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-28 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${bar}`} style={{ width: `${clamped}%` }} />
      </div>
      <div className="text-xs font-extrabold text-slate-600 tabular-nums">
        {clamped.toFixed(1)}%
      </div>
    </div>
  );
}

function CareerActiveTable({ rows = [], pctById = {}, onToggleSort, sortDir }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-base font-extrabold text-slate-900">
            Listado de carreras (USO) · Estudiantes activos
          </div>
          <div className="mt-1 text-sm text-slate-500">
            La barra muestra el % de la población estudiantil activa que representa cada carrera.
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSort}
          className="shrink-0 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
          title="Ordenar por Activos"
        >
          <span className="text-slate-500">⇅</span>
          Ordenar
          <span className="text-slate-400">({sortDir})</span>
        </button>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
        <div className="grid grid-cols-12 gap-0 bg-slate-50 px-5 py-3 text-[11px] font-extrabold tracking-widest text-slate-500 uppercase">
          <div className="col-span-4">Facultad</div>
          <div className="col-span-5">Carrera</div>
          <div className="col-span-1 text-left">Activos</div>
          <div className="col-span-2">% del total activo</div>
        </div>

        <div className="divide-y divide-slate-100">
          {rows.map((r) => {
            const pct = pctById[r.id] ?? 0;

            return (
              <div
                key={r.id}
                className="grid grid-cols-12 items-center px-5 py-4 text-sm"
              >
                <div className="col-span-4 text-slate-600">{r.facultad}</div>

                <div className="col-span-5 font-extrabold text-slate-900">
                  {r.carrera}
                </div>

                <div className="col-span-1 text-left font-extrabold text-slate-900 tabular-nums">
                  {fmtNumber(r.activos)}
                </div>

                <div className="col-span-2">
                  <TableProgress pct={pct} tone={r.tone} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function OverviewAcademica() {
  const [data, setData] = useState(null);
  const [sortDir, setSortDir] = useState("desc");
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
          throw new Error("No se pudo cargar la información académica.");
        }

        const json = await res.json();

        if (!cancelled) {
          setData(json?.academica?.overview ?? {});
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

  const carrerasActivasRaw = useMemo(() => {
    return data?.carreras_activas?.items ?? [];
  }, [data]);

  const carrerasActivasList = useMemo(() => {
    return carrerasActivasRaw.map((r, i) => ({
      ...r,
      id: `carrera-${i}`,
      tone: i % 2 === 0 ? "blue" : "green",
    }));
  }, [carrerasActivasRaw]);

  const totalActivos = useMemo(() => {
    return carrerasActivasList.reduce(
      (acc, r) => acc + (Number(r.activos) || 0),
      0
    );
  }, [carrerasActivasList]);

  const pctById = useMemo(() => {
    const map = {};

    for (const r of carrerasActivasList) {
      map[r.id] = totalActivos > 0 ? (Number(r.activos) / totalActivos) * 100 : 0;
    }

    return map;
  }, [carrerasActivasList, totalActivos]);

  const sortedRows = useMemo(() => {
    const copy = [...carrerasActivasList];

    copy.sort((a, b) => {
      const aa = Number(a.activos) || 0;
      const bb = Number(b.activos) || 0;
      return sortDir === "desc" ? bb - aa : aa - bb;
    });

    return copy;
  }, [carrerasActivasList, sortDir]);

  function toggleSort() {
    setSortDir((d) => (d === "desc" ? "asc" : "desc"));
  }

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="font-semibold text-slate-600">
            Cargando datos académicos...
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
    <section data-view="OverviewAcademica" className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <CardKpi
          icon="📌"
          title="Total activos"
          value={fmtNumber(kpis.total_activos_count)}
          subtitle="Suma por carrera"
        />

        <CardKpi
          icon="🧾"
          title="Carreras listadas"
          value={fmtNumber(kpis.carreras_listadas_count)}
          subtitle="Oferta académica (pregrado/técnicos)"
        />

        <CardKpi
          icon="👥"
          title="Total de alumnos activos"
          value={fmtNumber(kpis.total_alumnos_activos_count)}
          subtitle="Ciclo 1-2026"
        />

        <CardKpi
          icon="🎓"
          title="Promedio anual de graduados"
          value={fmtNumber(kpis.promedio_anual_graduados_count)}
          subtitle="Total de Universidad"
        />
      </div>

      <Panel title="Académica" icon="📚">
        <CareerActiveTable
          rows={sortedRows}
          pctById={pctById}
          onToggleSort={toggleSort}
          sortDir={sortDir}
        />
      </Panel>
    </section>
  );
}