import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function initials(name = "") {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join("") || "U";
}

export default function TopBar({ title, subtitle, showBack = false }) {
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();

  const displayName = user?.nombre || "Usuario";
  const role = user?.rol || "Sesión activa";

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function openModal() {
    setDropdownOpen(false);
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword !== form.confirmPassword) {
      setError("Las contraseñas nuevas no coinciden");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.message); return; }

      setSuccess(data.message);
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="bg-white border-b border-slate-200">
        <div className="px-6 py-4 flex items-center justify-between">
          {/* LEFT */}
          <div className="flex items-center gap-4">
            {showBack && (
              <button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-2
                           text-indigo-700 font-semibold hover:bg-indigo-100 transition"
              >
                <span className="text-lg">←</span>
                <span className="hidden sm:inline">Inicio</span>
              </button>
            )}
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 leading-tight">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-3">
            {/* User chip con dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50 transition"
              >
                <div className="h-9 w-9 rounded-xl bg-slate-100 grid place-items-center font-bold text-slate-700">
                  {initials(displayName)}
                </div>
                <div className="leading-tight text-left">
                  <div className="text-sm font-semibold text-slate-900">{displayName}</div>
                  <div className="text-xs text-slate-500">{role}</div>
                </div>
                <span className="text-slate-400 text-xs ml-1">{dropdownOpen ? "▲" : "▼"}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white shadow-lg z-50 overflow-hidden">
                  <button
                    onClick={openModal}
                    className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition flex items-center gap-2"
                  >
                    <span>🔑</span> Cambiar contraseña
                  </button>
                </div>
              )}
            </div>

            {/* Logout */}
            <button
              onClick={logout}
              className="rounded-2xl bg-slate-900 text-white px-4 py-3 text-sm font-semibold hover:opacity-90 transition"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Modal cambiar contraseña */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-extrabold mb-1">Cambiar contraseña</h2>
            <p className="text-xs text-slate-500 mb-5">{displayName} · {role}</p>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Contraseña actual</label>
                <input
                  type="password"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.currentPassword}
                  onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nueva contraseña</label>
                <input
                  type="password"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Confirmar nueva contraseña</label>
                <input
                  type="password"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}
              {success && <p className="text-sm text-emerald-600">{success}</p>}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-2xl border border-slate-200 py-2.5 text-sm font-medium hover:bg-slate-50 transition"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold transition disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Actualizar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
