import { Outlet } from "react-router-dom";
import TopBar from "../../../components/TopBar.jsx";
import SideItem from "../../../components/dashboard/SideItem.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";

export default function AcademicaDashboard() {
  const base = "/dashboards/academica";
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <TopBar
        title="Académica"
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
                  Académica
                </div>
              </div>

              <nav className="space-y-2">
                {/* end=true para que solo se active en la ruta exacta */}
                <SideItem to={base} label="Visión General" icon="▦" end />

                <SideItem
                  to={`${base}/planta`}
                  label="Planta docente"
                  icon="👥"
                />
                <SideItem
                  to={`${base}/desempeno`}
                  label="Desempeño docente"
                  icon="📋"
                />
                <SideItem
                  to={`${base}/carga`}
                  label="Carga y cobertura"
                  icon="🗓️"
                />
                <SideItem
                  to={`${base}/estudiantes`}
                  label="Estudiantes"
                  icon="➕"
                />
                <SideItem
                  to={`${base}/permanencia`}
                  label="Permanencia"
                  icon="🔁"
                />
                <SideItem
                  to={`${base}/rendimiento`}
                  label="Rendimiento"
                  icon="📊"
                />
                <SideItem
                  to={`${base}/egreso`}
                  label="Egreso y graduación"
                  icon="🎓"
                />
                <SideItem
                  to={`${base}/trabajo`}
                  label="Trabajo empleabilidad"
                  icon="💼"
                />
                <SideItem
                  to={`${base}/investigacion`}
                  label="Investigación e internacionalización"
                  icon="🌐"
                />
                <SideItem
                  to={`${base}/infraestructura`}
                  label="Infraestructura"
                  icon="🏢"
                />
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