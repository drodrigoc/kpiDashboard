import React, { useEffect, useMemo, useState } from "react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/academica`;

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getByPath(obj, path, fallback = "") {
  return path.split(".").reduce((acc, key) => acc?.[key], obj) ?? fallback;
}

function setByPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  let current = obj;

  for (const key of keys) {
    if (!(key in current) || current[key] == null) {
      current[key] = {};
    }
    current = current[key];
  }

  current[last] = value;
}

function labelize(text) {
  return String(text)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function isNumeric(value) {
  return typeof value === "number";
}

function createEmptyFromSample(sample) {
  if (Array.isArray(sample)) return [];
  if (typeof sample === "number") return 0;
  if (typeof sample === "boolean") return false;
  if (typeof sample === "string") {
    if (sample.startsWith("#")) return "#2563eb";
    return "";
  }
  if (sample && typeof sample === "object") {
    return Object.fromEntries(
      Object.entries(sample).map(([key, value]) => [
        key,
        createEmptyFromSample(value),
      ])
    );
  }
  return "";
}

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50"
      >
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        <span className="text-slate-500 text-xl font-bold">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && <div className="px-6 pb-6 space-y-5">{children}</div>}
    </section>
  );
}

function Field({ label, value, onChange, path }) {
  const type = isNumeric(value) ? "number" : path.toLowerCase().includes("color") ? "color" : "text";

  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <input
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        type={type}
        value={value ?? ""}
        step={type === "number" ? "any" : undefined}
        onChange={(e) => {
          const nextValue = type === "number" ? Number(e.target.value) : e.target.value;
          onChange(nextValue);
        }}
      />
    </label>
  );
}

function ArrayEditor({ label, value, path, updateField }) {
  const addItem = () => {
    const sample = value?.[0] ?? {};
    const next = [...value, createEmptyFromSample(sample)];
    updateField(path, next);
  };

  const removeItem = (index) => {
    const next = value.filter((_, i) => i !== index);
    updateField(path, next);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-black text-slate-800">{label}</h3>
        <button
          type="button"
          onClick={addItem}
          className="rounded-xl px-4 py-2 font-semibold bg-slate-900 text-white hover:bg-slate-800"
        >
          Agregar
        </button>
      </div>

      {value.map((item, index) => (
        <div
          key={index}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4"
        >
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-700">
              Registro {index + 1}
            </span>
            <button
              type="button"
              onClick={() => removeItem(index)}
              className="rounded-xl px-3 py-2 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
            >
              Eliminar
            </button>
          </div>

          <DynamicEditor
            data={item}
            path={`${path}.${index}`}
            updateField={updateField}
          />
        </div>
      ))}
    </div>
  );
}

function DynamicEditor({ data, path, updateField }) {
  if (Array.isArray(data)) {
    return (
      <ArrayEditor
        label={labelize(path.split(".").at(-1))}
        value={data}
        path={path}
        updateField={updateField}
      />
    );
  }

  if (data && typeof data === "object") {
    return (
      <div className="space-y-5">
        {Object.entries(data).map(([key, value]) => {
          const currentPath = path ? `${path}.${key}` : key;

          if (Array.isArray(value)) {
            return (
              <ArrayEditor
                key={currentPath}
                label={labelize(key)}
                value={value}
                path={currentPath}
                updateField={updateField}
              />
            );
          }

          if (value && typeof value === "object") {
            return (
              <div
                key={currentPath}
                className="rounded-2xl border border-slate-200 p-5 bg-white space-y-4"
              >
                <h3 className="text-lg font-black text-slate-800">
                  {labelize(key)}
                </h3>
                <DynamicEditor
                  data={value}
                  path={currentPath}
                  updateField={updateField}
                />
              </div>
            );
          }

          return (
            <Field
              key={currentPath}
              label={labelize(key)}
              path={currentPath}
              value={value}
              onChange={(v) => updateField(currentPath, v)}
            />
          );
        })}
      </div>
    );
  }

  return (
    <Field
      label={labelize(path.split(".").at(-1))}
      path={path}
      value={data}
      onChange={(v) => updateField(path, v)}
    />
  );
}

export default function FormularioAcademica() {
  const [formData, setFormData] = useState({ academica: {} });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [jsonPreview, setJsonPreview] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(API_URL);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de académica.");
        }

        const data = await res.json();

        if (!cancelled) {
          setFormData(data);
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

  const updateField = (path, value) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      setByPath(next, path, value);
      return next;
    });
  };

  const guardarEnServidor = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(result?.message || "No se pudo guardar el archivo JSON.");
      }

      setMessage("JSON de académica actualizado correctamente.");
    } catch (err) {
      setError(err.message || "Ocurrió un error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const payload = useMemo(() => JSON.stringify(formData, null, 2), [formData]);

  const sections = [
    ["overview", "Overview"],
    ["planta_docente", "Planta docente"],
    ["desempenio_docente", "Desempeño docente"],
    ["carga", "Carga académica"],
    ["estudiantes", "Estudiantes"],
    ["permanencia", "Permanencia"],
    ["rendimiento", "Rendimiento"],
    ["egreso", "Egreso"],
    ["empleabilidad", "Empleabilidad"],
    ["investigacion", "Investigación e internacionalización"],
    ["infraestructura", "Infraestructura"],
    ["acreditacion", "Acreditación"],
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-6 md:p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <p className="text-slate-700 font-semibold">
            Cargando datos académicos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">
              Formulario Académica
            </h1>
            <p className="text-slate-500 font-medium">
              Actualización de datos para dashboards académicos.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setJsonPreview((prev) => !prev)}
              className="rounded-xl px-4 py-3 font-semibold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
            >
              {jsonPreview ? "Ocultar JSON" : "Ver JSON"}
            </button>

            <button
              type="button"
              onClick={guardarEnServidor}
              disabled={saving}
              className="rounded-xl px-4 py-3 font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>

        {message ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700 font-medium">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 font-medium">
            {error}
          </div>
        ) : null}

        {sections.map(([key, title], index) => {
          const data = getByPath(formData, `academica.${key}`, null);

          if (!data) return null;

          return (
            <Section key={key} title={title} defaultOpen={index === 0}>
              <DynamicEditor
                data={data}
                path={`academica.${key}`}
                updateField={updateField}
              />
            </Section>
          );
        })}

        {jsonPreview ? (
          <div className="bg-slate-950 text-slate-100 rounded-3xl p-6 overflow-auto">
            <pre className="text-xs leading-relaxed">{payload}</pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}