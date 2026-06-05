import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import TopBar from "../../components/TopBar.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const MODULOS = [
  { id: "academica", label: "Área Académica" },
  { id: "investigacion", label: "Investigación" },
  { id: "proyeccion", label: "Proyección Social" },
  { id: "talento", label: "Talento Humano" },
  { id: "estudiantes-graduados", label: "Estudiantes y Graduados" },
  { id: "administracion", label: "Administración" },
  { id: "tecnologia", label: "Tecnología" },
  { id: "calidad", label: "Calidad" },
];

const ROLES = [
  { id: "administrador", label: "Administrador" },
  { id: "coordinador", label: "Coordinador" },
  { id: "visualizador", label: "Visualizador" },
];

const ROL_BADGE = {
  administrador: "bg-indigo-100 text-indigo-700",
  coordinador: "bg-amber-100 text-amber-700",
  visualizador: "bg-slate-100 text-slate-600",
};

const EMPTY_FORM = {
  nombre: "",
  email: "",
  password: "",
  rol: "visualizador",
  modulo_asignado: "",
};

export default function Usuarios() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  async function fetchUsers() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/users`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setUsers(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(u) {
    setForm({
      nombre: u.nombre,
      email: u.email,
      password: "",
      rol: u.rol,
      modulo_asignado: u.modulo_asignado || "",
    });
    setEditingId(u.id);
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    const body = { ...form };
    if (editingId && !body.password) delete body.password;
    if (body.rol !== "coordinador") body.modulo_asignado = null;

    try {
      const url = editingId ? `${API_URL}/api/users/${editingId}` : `${API_URL}/api/users`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
      const data = await res.json();

      if (!res.ok) { setFormError(data.message); return; }

      setModalOpen(false);
      fetchUsers();
    } catch {
      setFormError("Error de conexión");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`${API_URL}/api/users/${id}`, { method: "DELETE", headers });
      const data = await res.json();
      if (!res.ok) { setError(data.message); return; }
      setConfirmDelete(null);
      fetchUsers();
    } catch {
      setError("Error al eliminar");
    }
  }

  async function toggleActivo(u) {
    await fetch(`${API_URL}/api/users/${u.id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ activo: !u.activo }),
    });
    fetchUsers();
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <TopBar
        title="Gestión de Usuarios"
        subtitle="Administra los accesos al portal institucional"
      />

      <main className="mx-auto max-w-5xl px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Usuarios</h1>
            <button
              onClick={() => navigate("/")}
              className="mt-1 text-sm text-indigo-600 hover:underline"
            >
              ← Volver al inicio
            </button>
          </div>
          <button
            onClick={openCreate}
            className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 transition px-5 py-2.5 text-sm font-semibold text-white"
          >
            + Nuevo usuario
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center text-slate-400 py-20">Cargando...</div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600">Nombre</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600">Email</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600">Rol</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600">Módulo</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600">Estado</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr
                    key={u.id}
                    className={`border-b border-slate-100 last:border-0 ${i % 2 === 1 ? "bg-slate-50/50" : ""}`}
                  >
                    <td className="px-5 py-3 font-medium">{u.nombre}</td>
                    <td className="px-5 py-3 text-slate-500">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${ROL_BADGE[u.rol]}`}>
                        {u.rol}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {u.modulo_asignado
                        ? MODULOS.find((m) => m.id === u.modulo_asignado)?.label || u.modulo_asignado
                        : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => toggleActivo(u)}
                        className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold cursor-pointer transition ${
                          u.activo ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                        }`}
                      >
                        {u.activo ? "Activo" : "Inactivo"}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => openEdit(u)}
                          className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-medium hover:bg-slate-100 transition"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setConfirmDelete(u)}
                          className="rounded-xl border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      No hay usuarios registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal crear/editar */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-extrabold mb-5">
              {editingId ? "Editar usuario" : "Nuevo usuario"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nombre</label>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email</label>
                <input
                  type="email"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Contraseña {editingId && <span className="font-normal text-slate-400">(dejar vacío para no cambiar)</span>}
                </label>
                <input
                  type="password"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingId}
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Rol</label>
                <select
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.rol}
                  onChange={(e) => setForm({ ...form, rol: e.target.value, modulo_asignado: "" })}
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>

              {form.rol === "coordinador" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Módulo asignado</label>
                  <select
                    className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    value={form.modulo_asignado}
                    onChange={(e) => setForm({ ...form, modulo_asignado: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar módulo...</option>
                    {MODULOS.map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {formError && (
                <div className="text-sm text-red-600">{formError}</div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-2xl border border-slate-200 py-2.5 text-sm font-medium hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold transition disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmar eliminación */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl text-center">
            <div className="text-3xl mb-3">⚠️</div>
            <h2 className="text-lg font-bold mb-2">¿Eliminar usuario?</h2>
            <p className="text-sm text-slate-500 mb-5">
              Se eliminará permanentemente a <span className="font-semibold text-slate-700">{confirmDelete.nombre}</span>.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-2xl border border-slate-200 py-2.5 text-sm font-medium hover:bg-slate-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(confirmDelete.id)}
                className="flex-1 rounded-2xl bg-red-600 hover:bg-red-500 text-white py-2.5 text-sm font-semibold transition"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
