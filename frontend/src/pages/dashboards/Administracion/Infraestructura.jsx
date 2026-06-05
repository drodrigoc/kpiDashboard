import { useEffect, useState } from "react";
import CardKpi from "../../../components/dashboard/KpiCard.jsx";

function fmtNumber(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("es-SV");
}

export default function OverviewInfraestructura() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/administracion`);

        if (!res.ok) {
          throw new Error("No se pudo cargar la información.");
        }

        const json = await res.json(); // 🔥 corregido
        setDashboardData(json);
      } catch (err) {
        setError(err.message || "Error al cargar los datos.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <div className="p-6">Cargando datos...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const d = dashboardData?.administracion?.infraestructura;

  const kpis = d?.kpis ?? {};
  const edificios = d?.detalle_por_edificio?.edificios ?? [];
  const recursos = d?.recursos_y_seguridad?.recursos ?? [];

  return (
    <div className="space-y-6">
      <div className="text-2xl font-extrabold text-slate-900">
        Capacidad de Infraestructura
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <CardKpi
          icon="🧾"
          title="Área Total Campus"
          value={`${fmtNumber(kpis.area_total_m2)} m²`}
          subtitle="Total general"
        />
        <CardKpi
          icon="🖥️"
          title="Aulas Disponibles"
          value={fmtNumber(kpis.aulas_disponibles_count)}
          subtitle="Capacidad actual"
        />
        <CardKpi
          icon="✅"
          title="Laboratorios"
          value={fmtNumber(kpis.laboratorios_activos_count)}
          subtitle="Activos"
        />
        <CardKpi
          icon="🌳"
          title="Zonas Verdes"
          value={`${fmtNumber(kpis.zonas_verdes_arboles_count)} Árboles`}
          subtitle="Inventario"
        />
      </div>

      {/* Lower panels */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Detalle por Edificio */}
        <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5">
            <div className="text-lg font-extrabold text-slate-900">
              Detalle por Edificio
            </div>
            <button className="text-sm font-extrabold text-blue-600 hover:text-blue-700">
              Ver todo
            </button>
          </div>

          <div className="px-6 pb-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[11px] uppercase tracking-widest text-slate-400 border-t border-b border-slate-100">
                    <th className="py-4 pr-4">Edificio</th>
                    <th className="py-4 pr-4">Aulas/Oficinas</th>
                    <th className="py-4 pr-4">Equipamiento</th>
                    <th className="py-4 pr-4">Estado AC</th>
                  </tr>
                </thead>
                <tbody>
                  {edificios.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="py-5 pr-4">
                        <div className="font-extrabold text-slate-900">
                          {row.edificio}
                        </div>
                      </td>

                      <td className="py-5 pr-4">
                        <div className="text-slate-700 font-semibold">
                          {row.aulas} / {row.oficinas}
                        </div>
                      </td>

                      <td className="py-5 pr-4">
                        <div className="text-slate-700">{row.equipamiento}</div>
                      </td>

                      <td className="py-5 pr-4">
                        <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                          {row.acEstado}: {row.acBtu}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {!edificios.length && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-sm text-slate-500"
                      >
                        No hay datos de edificios cargados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recursos y Seguridad */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="text-lg font-extrabold text-slate-900">
            Recursos y Seguridad
          </div>

          <div className="mt-6 space-y-3">
            {recursos.map((r, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {r.tone === "danger" ? (
                    <div className="w-7 h-7 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600 font-extrabold">
                      {r.icon}
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 font-extrabold">
                      {r.icon}
                    </div>
                  )}

                  <div className="font-extrabold text-slate-900">{r.label}</div>
                </div>

                <div className="font-extrabold text-slate-900">{r.value}</div>
              </div>
            ))}

            {!recursos.length && (
              <div className="text-sm text-slate-500">
                No hay datos de recursos cargados.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}