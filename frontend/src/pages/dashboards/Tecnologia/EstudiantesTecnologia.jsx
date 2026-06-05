import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import ProgressBar from "../../../components/dashboard/ProgressBar.jsx";
import MiniBars from "../../../components/dashboard/MiniBars.jsx";
import SimpleTable from "../../../components/dashboard/SimpleTable.jsx";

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

export default function EstudiantesTecnologia() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/tecnologia`);
        if (!res.ok) {
          throw new Error("No se pudieron cargar los datos de tecnología.");
        }

        const data = await res.json();

        if (!cancelled) {
          setDashboardData(data);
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

  const estudiantes = dashboardData?.tecnologia?.estudiantes ?? {};

  /* =========================
   * 1) GRADUACIÓN
   * ========================= */
  const graduacion = estudiantes?.graduacion ?? {};
  const graduacionKpis = graduacion?.kpis ?? {};

  const tasaGraduacionValue = fmtPercent(graduacionKpis?.tasa_graduacion_pct);
  const totalGraduadosAnioValue = fmtNumber(graduacionKpis?.total_graduados_anio);
  const tiempoPromedioValue = String(graduacionKpis?.tiempo_promedio_anios ?? 0);
  const programasValue = fmtNumber(graduacionKpis?.programas_count);

  const graduadosPorFacultad = graduacion?.graduados_por_facultad ?? [];
  const cohorteHistorica = graduacion?.cohorte_historica ?? [];

  const cohorteHistoricaBars = cohorteHistorica.map((item) => Number(item?.value) || 0);
  const cohorteHistoricaLabels = cohorteHistorica.map((item) => item?.label ?? "-");

  const maxFacultad = Math.max(
    1,
    ...graduadosPorFacultad.map((x) => Number(x?.value) || 0)
  );

  /* =========================
   * 2) ADMISIÓN Y MATRÍCULA
   * ========================= */
  const admisionMatricula = estudiantes?.admision_matricula ?? {};

  const matriculaTotalActivaValue = fmtNumber(admisionMatricula?.matricula_total_activa);
  const variacionInteranualRaw = Number(admisionMatricula?.variacion_interanual_pct ?? 0);
  const variacionInteranualValue = `${variacionInteranualRaw >= 0 ? "+" : ""}${variacionInteranualRaw}%`;

  const tasaAdmisionValue = fmtPercent(admisionMatricula?.tasa_admision_pct);
  const admitidosValue = fmtNumber(admisionMatricula?.admitidos);
  const postulantesValue = fmtNumber(admisionMatricula?.postulantes);
  const admisionBars = admisionMatricula?.admision_bars ?? [];

  const matriculaPorFacultad = admisionMatricula?.matricula_por_facultad ?? [];

  /* =========================
   * 3) MOVILIDAD INTERNACIONAL
   * ========================= */
  const movilidad = estudiantes?.movilidad_internacional ?? {};
  const movilidadKpis = movilidad?.kpis ?? {};

  const movilidadEstudiantesValue = fmtNumber(movilidadKpis?.estudiantes_movilidad);
  const paisesDestinoValue = fmtNumber(movilidadKpis?.paises_destino);
  const programasActivosValue = fmtNumber(movilidadKpis?.programas_activos);
  const tasaParticipacionValue = fmtPercent(movilidadKpis?.tasa_participacion_pct);

  const movilidadTableRows = (movilidad?.movilidad_por_programa ?? []).map((item) => [
    item?.tipo_programa ?? "-",
    fmtNumber(item?.cantidad),
    item?.principal_destino ?? "-",
  ]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600 font-medium">Cargando datos de estudiantes de tecnología...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-3xl p-6 shadow-sm">
        <p className="font-semibold">Error</p>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Panel title="1. Graduación" icon="🎓">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <CardKpi
            icon="✅"
            title="Tasa de Graduación"
            value={tasaGraduacionValue}
            subtitle="Cohorte inicial vs graduados"
          />
          <CardKpi
            icon="👨‍🎓"
            title="Total Graduados Año"
            value={totalGraduadosAnioValue}
            subtitle="Último periodo"
          />
          <CardKpi
            icon="⏱️"
            title="Tiempo Promedio"
            value={tiempoPromedioValue}
            subtitle="años"
          />
          <CardKpi
            icon="📚"
            title="Programas"
            value={programasValue}
            subtitle="Oferta académica"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-sm font-extrabold text-slate-700 uppercase mb-4">
              Graduados por Facultad
            </div>

            <div className="space-y-4">
              {graduadosPorFacultad.map((row, idx) => {
                const rawValue = Number(row?.value) || 0;
                const pct = Math.round((rawValue / maxFacultad) * 100);

                return (
                  <div key={`${row?.label ?? "facultad"}-${idx}`} className="flex items-center gap-4">
                    <div className="w-28 font-semibold text-slate-700">
                      {row?.label ?? "-"}
                    </div>
                    <div className="flex-1">
                      <ProgressBar value={pct} color="green" />
                    </div>
                    <div className="w-16 text-right font-extrabold text-slate-900">
                      {fmtNumber(rawValue)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-sm font-extrabold text-slate-700 uppercase mb-4 text-center">
              Cohorte Histórica
            </div>

            <div className="h-40 flex items-end justify-center">
              <div className="w-full max-w-xl">
                <MiniBars
                  values={cohorteHistoricaBars}
                  labels={cohorteHistoricaLabels}
                  tone="blue"
                />
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="2. Admisión y Matrícula" icon="📈">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl p-6 text-white bg-gradient-to-b from-blue-600 to-blue-700 relative overflow-hidden">
            <div className="absolute -right-8 -top-10 opacity-15 text-[140px] select-none">
              🎓
            </div>

            <div className="text-sm font-extrabold uppercase opacity-90">
              Matrícula Total Activa
            </div>

            <div className="text-5xl font-black mt-3">
              {matriculaTotalActivaValue}
            </div>

            <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 border border-white/20 font-bold">
              <span>{variacionInteranualRaw >= 0 ? "↗" : "↘"}</span>
              <span>{variacionInteranualValue} interanual</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <div className="text-xs font-extrabold text-slate-500 uppercase">
              Tasa de Admisión
            </div>

            <div className="text-4xl font-black text-slate-900 mt-2">
              {tasaAdmisionValue}
            </div>

            <div className="text-sm text-slate-600 mt-2">
              {admitidosValue} Admitidos / {postulantesValue} Postulantes
            </div>

            <div className="mt-6">
              <MiniBars data={admisionBars} />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <div className="text-xs font-extrabold text-slate-500 uppercase mb-4">
              Matrícula por Facultad
            </div>

            <div className="space-y-4">
              {matriculaPorFacultad.map((r, i) => (
                <div
                  key={`${r?.label ?? "matricula"}-${i}`}
                  className="flex items-center justify-between"
                >
                  <span className="font-semibold text-slate-700">
                    {r?.label ?? "-"}
                  </span>
                  <span className="font-black text-blue-600">
                    {r?.display ?? fmtNumber(r?.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="3. Movilidad Internacional" icon="🌐">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <CardKpi
            icon="🧳"
            title="Estudiantes en Movilidad"
            value={movilidadEstudiantesValue}
            subtitle="Total"
          />
          <CardKpi
            icon="🗺️"
            title="Países de Destino"
            value={paisesDestinoValue}
            subtitle="Cobertura"
          />
          <CardKpi
            icon="📌"
            title="Programas Activos"
            value={programasActivosValue}
            subtitle="Vigentes"
          />
          <CardKpi
            icon="📊"
            title="Tasa de Participación"
            value={tasaParticipacionValue}
            subtitle="Población estudiantil"
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4">
          <SimpleTable
            title="Movilidad por Tipo de Programa"
            columns={["Tipo de Programa", "Cantidad", "Principal Destino"]}
            rows={movilidadTableRows}
          />
        </div>
      </Panel>
    </div>
  );
}