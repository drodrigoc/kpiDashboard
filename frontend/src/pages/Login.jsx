import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    const res = await login({ email, password });
    setLoading(false);
    if (res.ok) navigate("/", { replace: true });
    else setErr(res.message || "Error");
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 grid place-items-center text-white font-bold text-xs">
              USO
            </div>
            <div>
              <h1 className="text-xl font-extrabold leading-tight">Portal Institucional</h1>
              <p className="text-xs text-slate-500">Acceso al Dashboard KPIs</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <input
              type="email"
              className="w-full rounded-2xl px-4 py-3 outline-none border border-slate-200 bg-white
                         focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              className="w-full rounded-2xl px-4 py-3 outline-none border border-slate-200 bg-white
                         focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {err && <div className="text-sm text-red-600">{err}</div>}

            <button
              disabled={loading}
              className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
