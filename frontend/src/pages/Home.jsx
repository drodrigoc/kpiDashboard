// src/pages/Home.jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import TopBar from "../components/TopBar.jsx";

const UNIDADES = [
  {
    id: "academica",
    titulo: "Área Académica",
    desc: "Gestión académica, asignaturas y docentes.",
    badge: "bg-indigo-100 text-indigo-700",
    icon: "🎓",
  },
  {
    id: "investigacion",
    titulo: "Investigación",
    desc: "Proyectos, publicaciones y convocatorias.",
    badge: "bg-emerald-100 text-emerald-700",
    icon: "🔬",
  },
  {
    id: "proyeccion",
    titulo: "Proyección Social",
    desc: "Vinculación comunitaria y servicio social.",
    badge: "bg-amber-100 text-amber-700",
    icon: "🌱",
  },
  {
    id: "talento",
    titulo: "Talento Humano",
    desc: "Capacidades, conocimientos y habilidades.",
    badge: "bg-sky-100 text-sky-700",
    icon: "🧑‍🏫",
  },
  {
    id: "estudiantes-graduados",
    titulo: "Estudiantes y Graduados",
    desc: "Fomentar la colaboración continua.",
    badge: "bg-violet-100 text-violet-700",
    icon: "🧑‍🎓",
  },
  {
    id: "administracion",
    titulo: "Administración",
    desc: "Procesos administrativos y financieros.",
    badge: "bg-rose-100 text-rose-700",
    icon: "🏢",
  },
  {
    id: "tecnologia",
    titulo: "Tecnología",
    desc: "Sistemas, plataformas y soporte TI.",
    badge: "bg-cyan-100 text-cyan-700",
    icon: "💻",
  },
  {
    id: "calidad",
    titulo: "Calidad",
    desc: "Gestión de la calidad.",
    badge: "bg-teal-100 text-teal-700",
    icon: "⭐",
  },
];

function initials(name = "") {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join("") || "U";
}

const ROLE_LABELS = {
  administrador: "Administrador",
  coordinador: "Coordinador",
  visualizador: "Visualizador",
};

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const rol = user?.rol;

  const unidadesVisibles = UNIDADES.filter((u) => {
    if (rol === "administrador" || rol === "visualizador") return true;
    if (rol === "coordinador") return u.id === user?.modulo_asignado;
    return false;
  });

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <TopBar
        title="Dashboards KPIs"
        subtitle="Selecciona una unidad para acceder a su información"
      />

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-extrabold tracking-tight">Dashboards KPIs</h1>

          {rol === "administrador" && (
            <button
              onClick={() => navigate("/admin/usuarios")}
              className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-2 text-sm font-semibold text-white"
            >
              Gestión de usuarios
            </button>
          )}
        </div>

        {rol && (
          <p className="mt-2 text-sm text-slate-500">
            Sesión como <span className="font-semibold text-slate-700">{user?.nombre}</span>
            {" · "}
            <span className="text-indigo-600 font-medium">{ROLE_LABELS[rol]}</span>
          </p>
        )}

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {unidadesVisibles.map((u) => (
            <button
              key={u.id}
              onClick={() => navigate(`/dashboards/${u.id}`)}
              className="group text-left rounded-3xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md transition"
            >
              <div className={`h-14 w-14 rounded-2xl ${u.badge} grid place-items-center text-2xl`}>
                {u.icon}
              </div>
              <div className="mt-5 text-xl font-bold">{u.titulo}</div>
              <div className="mt-2 text-sm text-slate-500">{u.desc}</div>
            </button>
          ))}
        </div>

        <footer className="mt-14 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} Universidad de Sonsonate · Portal Institucional
        </footer>
      </main>
    </div>
  );
}
