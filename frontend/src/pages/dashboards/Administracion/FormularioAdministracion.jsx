import React, { useEffect, useMemo, useState } from "react";

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function setByPath(obj, path, value) {
  const normalized = path.replace(/\[(\d+)\]/g, ".$1");
  const keys = normalized.split(".");
  const last = keys.pop();
  let current = obj;

  for (const key of keys) {
    if (!(key in current) || current[key] == null) {
      current[key] = /^\d+$/.test(key) ? [] : {};
    }
    current = current[key];
  }

  current[last] = value;
}

function getByPath(obj, path, fallback = "") {
  const normalized = path.replace(/\[(\d+)\]/g, ".$1");
  return normalized.split(".").reduce((acc, key) => acc?.[key], obj) ?? fallback;
}

function toNumberIfNeeded(value, type) {
  if (type !== "number") return value;
  if (value === "") return "";
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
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

function Field({ label, value, onChange, type = "text", min, step }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <input
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        type={type}
        value={value}
        min={min}
        step={step}
        onChange={(e) => onChange(toNumberIfNeeded(e.target.value, type))}
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <select
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

const emptyData = {
  administracion: {
    overview: {
      kpis: {
        cumplimiento_institucional_pct: 0,
        ocupacion_campus_pct: 0,
        tramites_resueltos_pct: 0,
        indicadores_verde_count: 0,
      },
      charts: {
        cumplimiento_mensual: [],
      },
      donut: {
        total: 0,
        segments: [],
      },
    },
    infraestructura: {
      kpis: {
        area_total_m2: 0,
        aulas_disponibles_count: 0,
        laboratorios_activos_count: 0,
        zonas_verdes_arboles_count: 0,
      },
      detalle_por_edificio: {
        edificios: [],
      },
      recursos_y_seguridad: {
        recursos: [],
      },
    },
    acreditacion: {
      kpis: {
        indicadores_totales_count: 0,
        cumplimiento_global_pct: 0,
        alertas_count: 0,
      },
      matriz: {
        rows: [],
      },
    },
  },
};

export default function FormularioAdministracion() {
  const [formData, setFormData] = useState(emptyData);
  const [jsonPreview, setJsonPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/administracion`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de administración.");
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

  const addMonthlyPoint = () => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.overview.charts.cumplimiento_mensual.push({
        label: "NUEVO",
        value: 0,
      });
      return next;
    });
  };

  const removeMonthlyPoint = (index) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.overview.charts.cumplimiento_mensual.splice(index, 1);
      return next;
    });
  };

  const addDonutSegment = () => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.overview.donut.segments.push({
        label: "Nuevo segmento",
        value: 0,
        color: "#2563eb",
      });
      return next;
    });
  };

  const removeDonutSegment = (index) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.overview.donut.segments.splice(index, 1);
      return next;
    });
  };

  const addEdificio = () => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.infraestructura.detalle_por_edificio.edificios.push({
        edificio: "Nuevo edificio",
        aulas: 0,
        oficinas: 0,
        equipamiento: "",
        acEstado: "Operativo",
        acBtu: "0 BTU",
      });
      return next;
    });
  };

  const removeEdificio = (index) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.infraestructura.detalle_por_edificio.edificios.splice(index, 1);
      return next;
    });
  };

  const addRecurso = () => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.infraestructura.recursos_y_seguridad.recursos.push({
        icon: "➤",
        label: "Nuevo recurso",
        value: "",
        tone: "normal",
      });
      return next;
    });
  };

  const removeRecurso = (index) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.infraestructura.recursos_y_seguridad.recursos.splice(index, 1);
      return next;
    });
  };

  const addFilaAcreditacion = () => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.acreditacion.matriz.rows.push({
        dimension: "",
        criterio: "",
        indicador: "",
        asocType: "Proy",
        asociacion: "",
        estado: "Cumple",
      });
      return next;
    });
  };

  const removeFilaAcreditacion = (index) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      next.administracion.acreditacion.matriz.rows.splice(index, 1);
      return next;
    });
  };

  const guardarEnServidor = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/administracion`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result?.message || "No se pudo guardar el archivo JSON.");
      }

      setMessage("JSON actualizado correctamente en el backend.");
    } catch (err) {
      setError(err.message || "Ocurrió un error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const descargarJson = () => {
    const blob = new Blob([JSON.stringify(formData, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Administracion.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const payload = useMemo(() => JSON.stringify(formData, null, 2), [formData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-6 md:p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <p className="text-slate-700 font-semibold">Cargando datos de administración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Formulario de Administración</h1>
          </div>

          <div className="flex flex-wrap gap-3">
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

        <Section title="Visión General · KPIs" defaultOpen={true}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Cumplimiento institucional (%)"
              type="number"
              value={getByPath(formData, "administracion.overview.kpis.cumplimiento_institucional_pct")}
              onChange={(v) => updateField("administracion.overview.kpis.cumplimiento_institucional_pct", v)}
            />
            <Field
              label="Ocupación campus (%)"
              type="number"
              value={getByPath(formData, "administracion.overview.kpis.ocupacion_campus_pct")}
              onChange={(v) => updateField("administracion.overview.kpis.ocupacion_campus_pct", v)}
            />
            <Field
              label="Trámites resueltos (%)"
              type="number"
              value={getByPath(formData, "administracion.overview.kpis.tramites_resueltos_pct")}
              onChange={(v) => updateField("administracion.overview.kpis.tramites_resueltos_pct", v)}
            />
            <Field
              label="Indicadores verdes"
              type="number"
              value={getByPath(formData, "administracion.overview.kpis.indicadores_verde_count")}
              onChange={(v) => updateField("administracion.overview.kpis.indicadores_verde_count", v)}
            />
          </div>
          <h1>Cumplimiento mensual</h1>
          <div className="space-y-4">
            {formData.administracion.overview.charts.cumplimiento_mensual.map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-4">
                  <Field
                    label="Mes"
                    value={item.label}
                    onChange={(v) => updateField(`administracion.overview.charts.cumplimiento_mensual.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-6">
                  <Field
                    label="Valor"
                    type="number"
                    value={item.value}
                    onChange={(v) => updateField(`administracion.overview.charts.cumplimiento_mensual.${index}.value`, v)}
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() => removeMonthlyPoint(index)}
                    className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addMonthlyPoint}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar mes
            </button>
          </div>
          <h1>Cumplimiento acreditación</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Total"
              type="number"
              value={getByPath(formData, "administracion.overview.donut.total")}
              onChange={(v) => updateField("administracion.overview.donut.total", v)}
            />
          </div>

          <div className="space-y-4">
            {formData.administracion.overview.donut.segments.map((segment, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rougit nded-2xl border border-slate-200 p-4">
                <div className="md:col-span-4">
                  <Field
                    label="Etiqueta"
                    value={segment.label}
                    onChange={(v) => updateField(`administracion.overview.donut.segments.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    type="number"
                    value={segment.value}
                    onChange={(v) => updateField(`administracion.overview.donut.segments.${index}.value`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Color"
                    value={segment.color}
                    onChange={(v) => updateField(`administracion.overview.donut.segments.${index}.color`, v)}
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() => removeDonutSegment(index)}
                    className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addDonutSegment}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar segmento
            </button>
          </div>
        </Section>

        <Section title="Infraestructura · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Área total (m²)"
              type="number"
              value={getByPath(formData, "administracion.infraestructura.kpis.area_total_m2")}
              onChange={(v) => updateField("administracion.infraestructura.kpis.area_total_m2", v)}
            />
            <Field
              label="Aulas disponibles"
              type="number"
              value={getByPath(formData, "administracion.infraestructura.kpis.aulas_disponibles_count")}
              onChange={(v) => updateField("administracion.infraestructura.kpis.aulas_disponibles_count", v)}
            />
            <Field
              label="Laboratorios activos"
              type="number"
              value={getByPath(formData, "administracion.infraestructura.kpis.laboratorios_activos_count")}
              onChange={(v) => updateField("administracion.infraestructura.kpis.laboratorios_activos_count", v)}
            />
            <Field
              label="Árboles / zonas verdes"
              type="number"
              value={getByPath(formData, "administracion.infraestructura.kpis.zonas_verdes_arboles_count")}
              onChange={(v) => updateField("administracion.infraestructura.kpis.zonas_verdes_arboles_count", v)}
            />
          </div>
        </Section>

        <Section title="Infraestructura · Edificios">
          <div className="space-y-4">
            {formData.administracion.infraestructura.detalle_por_edificio.edificios.map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field
                    label="Edificio"
                    value={item.edificio}
                    onChange={(v) => updateField(`administracion.infraestructura.detalle_por_edificio.edificios.${index}.edificio`, v)}
                  />
                  <Field
                    label="Aulas"
                    type="number"
                    value={item.aulas}
                    onChange={(v) => updateField(`administracion.infraestructura.detalle_por_edificio.edificios.${index}.aulas`, v)}
                  />
                  <Field
                    label="Oficinas"
                    type="number"
                    value={item.oficinas}
                    onChange={(v) => updateField(`administracion.infraestructura.detalle_por_edificio.edificios.${index}.oficinas`, v)}
                  />
                  <Field
                    label="Equipamiento"
                    value={item.equipamiento}
                    onChange={(v) => updateField(`administracion.infraestructura.detalle_por_edificio.edificios.${index}.equipamiento`, v)}
                  />
                  <Field
                    label="Estado AC"
                    value={item.acEstado}
                    onChange={(v) => updateField(`administracion.infraestructura.detalle_por_edificio.edificios.${index}.acEstado`, v)}
                  />
                  <Field
                    label="AC BTU"
                    value={item.acBtu}
                    onChange={(v) => updateField(`administracion.infraestructura.detalle_por_edificio.edificios.${index}.acBtu`, v)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeEdificio(index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar edificio
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addEdificio}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar edificio
            </button>
          </div>
        </Section>

        <Section title="Infraestructura · Recursos y seguridad">
          <div className="space-y-4">
            {formData.administracion.infraestructura.recursos_y_seguridad.recursos.map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-2">
                  <Field
                    label="Icono"
                    value={item.icon}
                    onChange={(v) => updateField(`administracion.infraestructura.recursos_y_seguridad.recursos.${index}.icon`, v)}
                  />
                </div>
                <div className="md:col-span-4">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) => updateField(`administracion.infraestructura.recursos_y_seguridad.recursos.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    value={item.value}
                    onChange={(v) => updateField(`administracion.infraestructura.recursos_y_seguridad.recursos.${index}.value`, v)}
                  />
                </div>
                <div className="md:col-span-2">
                  <SelectField
                    label="Tone"
                    value={item.tone}
                    options={["normal", "danger"]}
                    onChange={(v) => updateField(`administracion.infraestructura.recursos_y_seguridad.recursos.${index}.tone`, v)}
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeRecurso(index)}
                    className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    X
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addRecurso}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar recurso
            </button>
          </div>
        </Section>

        <Section title="Acreditación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Indicadores totales"
              type="number"
              value={getByPath(formData, "administracion.acreditacion.kpis.indicadores_totales_count")}
              onChange={(v) => updateField("administracion.acreditacion.kpis.indicadores_totales_count", v)}
            />
            <Field
              label="Cumplimiento global (%)"
              type="number"
              value={getByPath(formData, "administracion.acreditacion.kpis.cumplimiento_global_pct")}
              onChange={(v) => updateField("administracion.acreditacion.kpis.cumplimiento_global_pct", v)}
            />
            <Field
              label="Alertas"
              type="number"
              value={getByPath(formData, "administracion.acreditacion.kpis.alertas_count")}
              onChange={(v) => updateField("administracion.acreditacion.kpis.alertas_count", v)}
            />
          </div>
        </Section>

        <Section title="Acreditación · Matriz">
          <div className="space-y-4">
            {formData.administracion.acreditacion.matriz.rows.map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field
                    label="Dimensión"
                    value={row.dimension}
                    onChange={(v) => updateField(`administracion.acreditacion.matriz.rows.${index}.dimension`, v)}
                  />
                  <Field
                    label="Criterio"
                    value={row.criterio}
                    onChange={(v) => updateField(`administracion.acreditacion.matriz.rows.${index}.criterio`, v)}
                  />
                  <Field
                    label="Indicador"
                    value={row.indicador}
                    onChange={(v) => updateField(`administracion.acreditacion.matriz.rows.${index}.indicador`, v)}
                  />
                  <SelectField
                    label="Tipo asociación"
                    value={row.asocType}
                    options={["Proy", "Prod", "Conv"]}
                    onChange={(v) => updateField(`administracion.acreditacion.matriz.rows.${index}.asocType`, v)}
                  />
                  <Field
                    label="Asociación"
                    value={row.asociacion}
                    onChange={(v) => updateField(`administracion.acreditacion.matriz.rows.${index}.asociacion`, v)}
                  />
                  <SelectField
                    label="Estado"
                    value={row.estado}
                    options={["Cumple", "En Proceso", "No Cumple"]}
                    onChange={(v) => updateField(`administracion.acreditacion.matriz.rows.${index}.estado`, v)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeFilaAcreditacion(index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addFilaAcreditacion}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar fila
            </button>
          </div>
        </Section>

        {jsonPreview && (
          <Section title="Vista previa del JSON">
            <pre className="overflow-auto rounded-2xl bg-slate-900 text-slate-100 p-4 text-sm whitespace-pre-wrap">
              {payload}
            </pre>
          </Section>
        )}
      </div>
    </div>
  );
}
