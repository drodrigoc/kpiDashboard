// src/pages/dashboards/EstudiantesGraduadosDashboard.jsx
// Plantilla UI (solo claro) basada en tu captura.
// Requiere: react-router-dom, Tailwind funcionando, y el TopBar (con showBack).

import { NavLink } from "react-router-dom";
import TopBar from "../../components/TopBar.jsx";

function CardKpi({ icon, title, value, subtitle, delta, deltaType = "up" }) {
  const deltaStyles =
    deltaType === "up"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : "bg-rose-50 text-rose-700 border-rose-100";

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="h-12 w-12 rounded-2xl bg-slate-50 border border-slate-200 grid place-items-center text-xl">
          {icon}
        </div>

        {delta && (
          <div className={`px-3 py-1 rounded-full text-xs font-bold border ${deltaStyles}`}>
            {deltaType === "up" ? "↗" : "↘"} {delta}
          </div>
        )}
      </div>

      <div className="mt-5 text-xs font-extrabold tracking-widest text-slate-400 uppercase">
        {title}
      </div>
      <div className="mt-2 text-3xl font-extrabold text-slate-900">{value}</div>
      <div className="mt-1 text-sm text-slate-500">{subtitle}</div>
    </div>
  );
}

function IndicatorRow({ icon, title, subtitle, rightTop, rightBottom, rightBottomTone = "muted" }) {
  const tone =
    rightBottomTone === "good"
      ? "text-emerald-600"
      : rightBottomTone === "info"
      ? "text-blue-600"
      : "text-slate-500";

  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-100 p-5">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 grid place-items-center text-xl">
          {icon}
        </div>
        <div>
          <div className="text-base font-bold text-slate-900">{title}</div>
          <div className="text-sm text-slate-500">{subtitle}</div>
        </div>
      </div>

      <div className="text-right">
        <div className="text-sm font-extrabold text-slate-900">{rightTop}</div>
        <div className={`text-xs font-bold ${tone}`}>{rightBottom}</div>
      </div>
    </div>
  );
}

function Donut({ total = "3,300", p1 = 86, p2 = 14 }) {
  // Simple donut con conic-gradient (sin librerías).
  const bg = `conic-gradient(#2563eb 0 ${p1}%, #22c55e ${p1}% ${p1 + p2}%, #eef2f7 ${p1 + p2}% 100%)`;

  return (
    <div className="flex items-center justify-center">
      <div
        className="h-44 w-44 rounded-full"
        style={{ background: bg }}
        aria-label="Distribución"
      >
        <div className="h-full w-full grid place-items-center">
          <div className="h-32 w-32 rounded-full bg-white grid place-items-center border border-slate-100">
            <div className="text-center">
              <div className="text-2xl font-extrabold text-slate-900">{total}</div>
              <div className="text-xs text-slate-500">Total</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SideItem({ to, label, icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 px-4 py-3 rounded-2xl transition",
          isActive
            ? "bg-blue-50 text-blue-700 font-semibold border border-blue-100"
            : "text-slate-600 hover:bg-slate-50",
        ].join(" ")
      }
      end
    >
      <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 grid place-items-center text-lg">
        {icon}
      </div>
      <span className="text-sm">{label}</span>
    </NavLink>
  );
}

export default function EstudiantesGraduadosDashboard() {
  // Rutas internas de la unidad "Estudiantes y Graduados"
  // Ajusta los "to" según tu router real.
  const base = "/dashboard/EstudiantesGraduados";

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <TopBar
        title="Visión General"
        subtitle="Monitoreo de indicadores clave"
        showBack
      />

      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-3">
            <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-sm">
              <div className="px-2 pb-3">
                <div className="text-xs font-extrabold tracking-widest text-slate-400 uppercase">
                  Estudiantes y Graduados
                </div>
              </div>

              <nav className="space-y-2">
                <SideItem to={`${base}`} label="Visión General" icon="▦" />
                <SideItem to={`${base}/becas`} label="Becas" icon="🎓" />
                <SideItem to={`${base}/bienestar`} label="Bienestar Univ." icon="📈" />
                <SideItem to={`${base}/servicio-social`} label="Servicio Social" icon="👥" />
                <SideItem to={`${base}/proyeccion`} label="Proyección Social" icon="🌍" />
                <SideItem to={`${base}/deportes`} label="Deportes" icon="🏆" />
                <SideItem to={`${base}/graduados`} label="Graduados" icon="🎓" />
                <SideItem to={`${base}/admision`} label="Admisión" icon="🧾" />
                <SideItem to={`${base}/datos`} label="Datos Generales" icon="🕒" />
                <SideItem to={`${base}/acreditacion`} label="Acreditación" icon="🛡️" />
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <section className="col-span-12 lg:col-span-9 space-y-6">
            {/* KPI row */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <CardKpi
                icon="🎓"
                title="Becados activos"
                value="1,248"
                subtitle="Total general"
                delta="4.5%"
                deltaType="up"
              />
              <CardKpi
                icon="👥"
                title="Antiguo ingreso"
                value="2,850"
                subtitle="Estudiantes regulares"
              />
              <CardKpi
                icon="🧑‍🎓"
                title="Nuevo ingreso"
                value="450"
                subtitle="Pre-U + Exonerados + Equiv."
                delta="2.1%"
                deltaType="down"
              />
              <CardKpi
                icon="🛡️"
                title="Acreditación"
                value="85%"
                subtitle="Indicadores cumplidos"
                delta="+5%"
                deltaType="up"
              />
            </div>

            {/* Lower panels */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Estado de Indicadores */}
              <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="text-lg font-extrabold text-slate-900">
                  Estado de Indicadores Clave
                </div>

                <div className="mt-5 space-y-4">
                  <IndicatorRow
                    icon="🎯"
                    title="Meta Admisión"
                    subtitle="Documentación completa"
                    rightTop="92%"
                    rightBottom="Alto"
                    rightBottomTone="good"
                  />

                  <IndicatorRow
                    icon="🌱"
                    title="Proyección Social"
                    subtitle="Nexus + USOVerde"
                    rightTop="12 Proyectos"
                    rightBottom="Activos"
                    rightBottomTone="info"
                  />
                </div>

                {/* espacio libre como en la plantilla */}
                <div className="mt-6 h-40 rounded-2xl bg-slate-50 border border-slate-100" />
              </div>

              {/* Resumen Distribución */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="text-lg font-extrabold text-slate-900">
                  Resumen Distribución
                </div>

                <div className="mt-6">
                  <Donut total="3,300" p1={86} p2={14} />
                </div>

                <div className="mt-8 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Antiguo Ingreso</span>
                    <span className="font-extrabold text-blue-600">86%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Nuevo Ingreso</span>
                    <span className="font-extrabold text-emerald-600">14%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer spacing */}
            <div className="h-6" />
          </section>
        </div>
      </div>
    </div>
  );
}
