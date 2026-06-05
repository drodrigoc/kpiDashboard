// src/pages/dashboards/EstudiantesGraduados/EstudiantesGraduadosDashboard.jsx
import { Outlet } from "react-router-dom";
import TopBar from "../../../components/TopBar.jsx";
import SideItem from "../../../components/dashboard/SideItem.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";

export default function EstudiantesGraduadosDashboard() {
  const base = "/dashboards/estudiantes-graduados";
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <TopBar
        title="Estudiantes y Graduados"
        subtitle="Monitoreo de indicadores clave"
        showBack
      />

      <div className="px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-2">
            <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-sm">
              <div className="px-2 pb-3">
                <div className="text-xs font-extrabold tracking-widest text-slate-400 uppercase">
                  Estudiantes y Graduados
                </div>
              </div>

              <nav className="space-y-2">
                {/* end=true para que solo se active en la ruta exacta */}
                <SideItem to={base} label="Visión General" icon="▦" end />
                <SideItem to={`${base}/becas`} label="Becas" icon="🎓" />
                <SideItem to={`${base}/bienestar`} label="Bienestar Univ." icon="📈" />
                <SideItem to={`${base}/servicio-social`} label="Servicio Social" icon="👥" />
                <SideItem to={`${base}/proyeccion`} label="Proyección Social" icon="🌍" />
                <SideItem to={`${base}/deportes`} label="Deportes" icon="🏆" />
                <SideItem to={`${base}/graduados`} label="Graduados" icon="🎓" />
                <SideItem to={`${base}/admision`} label="Admisión" icon="🧾" />
                <SideItem to={`${base}/datos`} label="Datos Generales" icon="🕒" />
                <SideItem to={`${base}/acreditacion`} label="Acreditación" icon="🛡️" />
                {user?.rol !== "visualizador" && <SideItem to={`${base}/actualizar`} label="Actualizar datos" icon="⚙️" />}
              </nav>
            </div>
          </aside>

          {/* Main content dinámico */}
          <section className="col-span-12 lg:col-span-9">
            <Outlet />
          </section>
        </div>
      </div>
    </div>
  );
}