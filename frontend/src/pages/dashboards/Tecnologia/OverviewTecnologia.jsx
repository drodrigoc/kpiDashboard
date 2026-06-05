import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";
import Panel from "../../../components/dashboard/Panel.jsx";
import ProgressBar from "../../../components/dashboard/ProgressBar.jsx";
import Donut from "../../../components/dashboard/Donut.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

export default function OverviewTecnologia() {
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

  const d = dashboardData?.tecnologia?.overview ?? {};

  /* ================= KPI VALUES ================= */
  const kpis = d?.kpis ?? {};

  const matriculaTotalValue = fmtNumber(kpis?.matricula_total);
  const tasaGraduacionValue = `${kpis?.tasa_graduacion_pct ?? 0}%`;
  const movilidadValue = fmtNumber(kpis?.movilidad_estudiantes_count);
  const ratioEquipoEstudianteValue = kpis?.ratio_equipo_estudiante ?? "0";
  const plataformasValue = fmtNumber(kpis?.plataformas_activas_count);
  const internetValue = `${kpis?.internet_promedio_usuario_mbps ?? 0} Mbps`;

  /* ================= EFICIENCIA ================= */
  const eficiencia = d?.eficiencia_recursos ?? {};
  const usoPlataformasValue = Number(eficiencia?.uso_plataformas_pct ?? 0);
  const coberturaWifiValue = Number(eficiencia?.cobertura_wifi_pct ?? 0);

  /* ================= DONUT ================= */
  const distribucionUsuarios = d?.distribucion_usuarios?.segments ?? [];

  const totalUsuarios = distribucionUsuarios.reduce(
    (acc, item) => acc + (Number(item?.value) || 0),
    0
  );


  /* ================= INDICADORES ================= */
  const indicadoresList = d?.indicadores_clave ?? [];

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <p className="text-slate-600 font-medium">Cargando datos de tecnología...</p>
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
      {/* ================= KPI ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        <CardKpi
          icon="👥"
          title="Matrícula Total"
          value={matriculaTotalValue}
          subtitle="Estudiantes activos"
        />

        <CardKpi
          icon="🎓"
          title="Tasa Graduación"
          value={tasaGraduacionValue}
          subtitle="Cohorte 2023"
        />

        <CardKpi
          icon="✈️"
          title="Movilidad"
          value={movilidadValue}
          subtitle="Estudiantes ext."
        />

        <CardKpi
          icon="💻"
          title="Ratio Eq/Est"
          value={ratioEquipoEstudianteValue}
          subtitle="Promedio institucional"
        />

        <CardKpi
          icon="🗄️"
          title="Plataformas"
          value={plataformasValue}
          subtitle="Sistemas activos"
        />

        <CardKpi
          icon="📶"
          title="Internet/Usr"
          value={internetValue}
          subtitle="Promedio por usuario"
        />
      </div>

      {/* ================= INDICADORES + EFICIENCIA ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Estado de Indicadores Clave" className="lg:col-span-2">
          <div className="space-y-4">
            {indicadoresList.map((item, index) => {
              const estado = (item?.estado ?? "").toLowerCase();

              const estadoColor =
                estado === "cumple"
                  ? "text-green-600 bg-green-100"
                  : estado === "proceso"
                  ? "text-blue-600 bg-blue-100"
                  : "text-red-600 bg-red-100";

              const estadoTexto =
                estado === "cumple"
                  ? "CUMPLE"
                  : estado === "proceso"
                  ? "EN PROCESO"
                  : "NO CUMPLE";

              return (
                <div
                  key={index}
                  className="flex items-center justify-between border-b pb-3 gap-4"
                >
                  <div>
                    <div className="font-semibold text-slate-800">
                      {item?.indicador ?? "-"}
                    </div>
                    <div className="text-xs text-slate-500 uppercase">
                      {item?.dimension ?? "-"}
                    </div>
                  </div>

                  <div className="font-bold text-slate-900">
                    {item?.valor ?? "-"}
                  </div>

                  <div
                    className={`text-xs px-3 py-1 rounded-full font-semibold whitespace-nowrap ${estadoColor}`}
                  >
                    {estadoTexto}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Eficiencia de Recursos">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Uso de Plataformas</span>
                <span className="font-semibold">{usoPlataformasValue}%</span>
              </div>
              <ProgressBar value={usoPlataformasValue} />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Cobertura Wi-Fi</span>
                <span className="font-semibold">{coberturaWifiValue}%</span>
              </div>
              <ProgressBar value={coberturaWifiValue} color="green" />
            </div>

            <div className="pt-4">
              <div className="text-sm font-semibold mb-3">
                Distribución por Usuario
              </div>

              <Donut total={totalUsuarios} segments={distribucionUsuarios} />

              <div className="mt-8 space-y-3">
                {distribucionUsuarios.map((item, index) => (
                  <div
                    key={`${item.label}-${index}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-500">{item.label ?? "Sin etiqueta"}</span>
                    <span className="font-extrabold text-slate-800">
                      {fmtNumber(item.value ?? 0)}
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