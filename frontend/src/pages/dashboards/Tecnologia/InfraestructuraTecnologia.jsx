import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import ProgressBar from "../../../components/dashboard/ProgressBar.jsx";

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

export default function InfraestructuraTecnologia() {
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

  const infraestructura = dashboardData?.tecnologia?.infraestructura ?? {};

  /* =========================
   * 4) RECURSOS TECNOLÓGICOS
   * ========================= */
  const recursosTecnologicos = infraestructura?.recursos_tecnologicos ?? {};
  const recursosKpis = recursosTecnologicos?.kpis ?? {};

  const eqEstudianteValue = recursosKpis?.ratio_equipo_estudiante ?? "0";
  const eqDocenteValue = recursosKpis?.ratio_equipo_docente ?? "0";
  const eqInvestigadorValue = recursosKpis?.ratio_equipo_investigador ?? "0";
  const totalEquiposComputoValue = fmtNumber(recursosKpis?.total_equipos_computo);

  /* =========================
   * 5) PLATAFORMAS DIGITALES
   * ========================= */
  const plataformasDigitales = infraestructura?.plataformas_digitales ?? {};
  const plataformasKpis = plataformasDigitales?.kpis ?? {};

  const plataformasActivasValue = fmtNumber(plataformasKpis?.plataformas_activas);
  const cursosVirtualizadosValue = fmtPercent(plataformasKpis?.cursos_virtualizados_pct);
  const disponibilidadSistemaValue = fmtPercent(plataformasKpis?.disponibilidad_sistema_pct);

  /* =========================
   * 6) CONECTIVIDAD Y ACCESO A INTERNET
   * ========================= */
  const conectividadInternet = infraestructura?.conectividad_internet ?? {};
  const conectividadKpis = conectividadInternet?.kpis ?? {};

  const anchoBandaTotalValue = conectividadKpis?.ancho_banda_total ?? "0";
  const promedioUsuarioValue = conectividadKpis?.promedio_usuario ?? "0";
  const coberturaWifiValue = fmtPercent(conectividadKpis?.cobertura_wifi_pct);

  const distribucionUnidadList =
    conectividadInternet?.distribucion_unidad_academica ?? [];

  const promedioDisponibilidadValue = fmtPercent(
    conectividadInternet?.promedio_disponibilidad_servicio_pct
  );

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600 font-medium">
          Cargando datos de infraestructura de tecnología...
        </p>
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="4. Recursos Tecnológicos" icon="💻">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardKpi
              icon="🖥️"
              title="Eq. Estudiante"
              value={eqEstudianteValue}
            />

            <CardKpi
              icon="👨‍🏫"
              title="Eq. Docente"
              value={eqDocenteValue}
            />

            <CardKpi
              icon="🔬"
              title="Eq. Investigador"
              value={eqInvestigadorValue}
            />

            <CardKpi
              icon="💻"
              title="Total Equipos Cómputo"
              value={totalEquiposComputoValue}
            />
          </div>
        </Panel>

        <Panel title="5. Plataformas Digitales" icon="🗄️">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardKpi
                icon="🧩"
                title="Plataformas Activas"
                value={plataformasActivasValue}
                subtitle="LMS, repositorios, ERP"
              />

              <CardKpi
                icon="📚"
                title="Cursos Virtualizados"
                value={cursosVirtualizadosValue}
                subtitle="Del total de la oferta"
              />
            </div>

            <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-2xl bg-emerald-100 flex items-center justify-center">
                  ✅
                </div>

                <div className="font-extrabold text-emerald-900">
                  Disponibilidad del Sistema
                </div>
              </div>

              <div className="text-3xl font-black text-emerald-600">
                {disponibilidadSistemaValue}
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="6. Conectividad y Acceso a Internet" icon="📶">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-8">
            <div>
              <div className="text-xs font-extrabold text-slate-500 uppercase">
                Ancho de Banda Total
              </div>
              <div className="text-4xl font-black text-blue-700 mt-2">
                {anchoBandaTotalValue}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold text-slate-500 uppercase">
                Promedio por Usuario
              </div>
              <div className="text-4xl font-black text-slate-900 mt-2">
                {promedioUsuarioValue}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold text-slate-500 uppercase">
                Cobertura Wi-Fi
              </div>
              <div className="text-4xl font-black text-emerald-600 mt-2">
                {coberturaWifiValue}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6">
            <div className="text-xs font-extrabold text-slate-500 uppercase mb-6">
              Distribución por Unidad Académica
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
              {distribucionUnidadList.map((u, idx) => {
                const value = Number(u?.value) || 0;

                return (
                  <div key={`${u?.label ?? "unidad"}-${idx}`}>
                    <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 uppercase mb-2">
                      <span>{u?.label ?? "-"}</span>
                      <span className="text-blue-700">{value}%</span>
                    </div>
                    <ProgressBar value={value} />
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="text-sm text-slate-500 italic font-semibold">
                Promedio de disponibilidad del servicio:{" "}
                <span className="text-blue-700 font-black">
                  {promedioDisponibilidadValue}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}