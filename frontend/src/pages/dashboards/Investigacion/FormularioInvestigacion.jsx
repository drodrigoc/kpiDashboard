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
        <span className="text-slate-500 text-xl font-bold">{open ? "−" : "+"}</span>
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
  investigacion: {
    overview: {
      kpis: {
        proyectos_totales: 0,
        ejecucion_presupuestaria_pct: 0,
        publicaciones_2026: 0,
        convenios_activos: 0,
      },
      ejecucion_mensual_consolidada: [],
      distribucion_por_unidad: {
        total: 0,
        segments: [],
      },
    },
    investigacion: {
      kpis: {
        inversion_ejecutada: 0,
        tasa_finalizacion_pct: 0,
        meta_productos: 0,
      },
      proyectos_institucionales: [],
    },
    ejecucion_financiera: {
      ejecucion_mensual_consolidada: [],
      totales: {
        asignado_total: 0,
        ejecutado_total: 0,
      },
    },
    revista_integracion: {
      kpis: {
        numeros_publicados: 0,
        articulos_en_revision: 0,
        dias_para_cierre: 0,
      },
      seguimiento_editorial_anual: [],
      kpis_calidad_editorial: [],
    },
    convenios: {
      kpis: {
        total_convenios: 0,
        vigentes: 0,
        internacionales: 0,
        actividades_activas: 0,
      },
      registro_instituciones_contraparte: [],
    },
    citam: {
      kpis: {
        proyectos: 0,
        transferencias: 0,
        beneficiarios: 0,
        ejecucion_mensual_pct: 0,
      },
      monitoreo_proyectos_aplicados_experimentales: [],
    },
    cidi: {
      kpis: {
        proyectos: 0,
        transferencias: 0,
        beneficiarios: 0,
        ejecucion_mensual_pct: 0,
      },
      monitoreo_proyectos_aplicados_experimentales: [],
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

export default function FormularioInvestigacion() {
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

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/investigacion`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de investigación.");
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

  const addItem = (path, newItem) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      const arr = [...getByPath(next, path, [])];
      arr.push(newItem);
      setByPath(next, path, arr);
      return next;
    });
  };

  const removeItem = (path, index) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      const arr = [...getByPath(next, path, [])];
      arr.splice(index, 1);
      setByPath(next, path, arr);
      return next;
    });
  };

  const guardarEnServidor = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/investigacion`, {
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

      setMessage("JSON de investigación actualizado correctamente en el backend.");
    } catch (err) {
      setError(err.message || "Ocurrió un error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const payload = useMemo(() => JSON.stringify(formData, null, 2), [formData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-6 md:p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <p className="text-slate-700 font-semibold">Cargando datos...</p>
        </div>
      </div>
    );
  }

  const overviewSegments = getByPath(
    formData,
    "investigacion.overview.distribucion_por_unidad.segments",
    []
  );

  const totalOverviewSegments = overviewSegments.reduce(
    (acc, item) => acc + (Number(item.value) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">
              Formulario de Investigación
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setJsonPreview((prev) => !prev)}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-200 text-slate-800 hover:bg-slate-300"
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

        <Section title="Overview · KPIs" defaultOpen={true}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Proyectos totales"
              type="number"
              value={getByPath(formData, "investigacion.overview.kpis.proyectos_totales")}
              onChange={(v) => updateField("investigacion.overview.kpis.proyectos_totales", v)}
            />
            <Field
              label="Ejecución presupuestaria (%)"
              type="number"
              value={getByPath(formData, "investigacion.overview.kpis.ejecucion_presupuestaria_pct")}
              onChange={(v) => updateField("investigacion.overview.kpis.ejecucion_presupuestaria_pct", v)}
            />
            <Field
              label="Publicaciones 2026"
              type="number"
              value={getByPath(formData, "investigacion.overview.kpis.publicaciones_2026")}
              onChange={(v) => updateField("investigacion.overview.kpis.publicaciones_2026", v)}
            />
            <Field
              label="Convenios activos"
              type="number"
              value={getByPath(formData, "investigacion.overview.kpis.convenios_activos")}
              onChange={(v) => updateField("investigacion.overview.kpis.convenios_activos", v)}
            />
          </div>
        </Section>

        <Section title="Overview · Ejecución mensual consolidada">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.overview.ejecucion_mensual_consolidada", []).map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4"
              >
                <div className="md:col-span-4">
                  <Field
                    label="Mes"
                    value={item.mes}
                    onChange={(v) =>
                      updateField(`investigacion.overview.ejecucion_mensual_consolidada.${index}.mes`, v)
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Asignado"
                    type="number"
                    value={item.asignado}
                    onChange={(v) =>
                      updateField(`investigacion.overview.ejecucion_mensual_consolidada.${index}.asignado`, v)
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Ejecutado"
                    type="number"
                    value={item.ejecutado}
                    onChange={(v) =>
                      updateField(`investigacion.overview.ejecucion_mensual_consolidada.${index}.ejecutado`, v)
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() => removeItem("investigacion.overview.ejecucion_mensual_consolidada", index)}
                    className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.overview.ejecucion_mensual_consolidada", {
                  mes: "",
                  asignado: 0,
                  ejecutado: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar mes
            </button>
          </div>
        </Section>

        <Section title="Overview · Distribución por unidad">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Total"
                type="number"
                value={getByPath(formData, "investigacion.overview.distribucion_por_unidad.total", totalOverviewSegments)}
                onChange={(v) => updateField("investigacion.overview.distribucion_por_unidad.total", v)}
              />
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-center">
                <span className="text-sm font-semibold text-slate-700">
                  Suma actual de segmentos: <strong>{totalOverviewSegments}</strong>
                </span>
              </div>
            </div>

            {overviewSegments.map((segment, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4"
              >
                <div className="md:col-span-4">
                  <Field
                    label="Etiqueta"
                    value={segment.label}
                    onChange={(v) =>
                      updateField(`investigacion.overview.distribucion_por_unidad.segments.${index}.label`, v)
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    type="number"
                    value={segment.value}
                    onChange={(v) =>
                      updateField(`investigacion.overview.distribucion_por_unidad.segments.${index}.value`, v)
                    }
                  />
                </div>
                <div className="md:col-span-3 space-y-2">
                  <span className="text-sm font-semibold text-slate-700">Color</span>
                  <input
                    type="color"
                    value={segment.color || "#2563eb"}
                    onChange={(e) =>
                      updateField(
                        `investigacion.overview.distribucion_por_unidad.segments.${index}.color`,
                        e.target.value
                      )
                    }
                    className="w-full h-12 rounded-xl border border-slate-300 cursor-pointer"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() => removeItem("investigacion.overview.distribucion_por_unidad.segments", index)}
                    className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.overview.distribucion_por_unidad.segments", {
                  label: "",
                  value: 0,
                  color: "#2563eb",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar segmento
            </button>
          </div>
        </Section>

        <Section title="Investigación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Inversión ejecutada"
              type="number"
              value={getByPath(formData, "investigacion.investigacion.kpis.inversion_ejecutada")}
              onChange={(v) => updateField("investigacion.investigacion.kpis.inversion_ejecutada", v)}
            />
            <Field
              label="Tasa de finalización (%)"
              type="number"
              value={getByPath(formData, "investigacion.investigacion.kpis.tasa_finalizacion_pct")}
              onChange={(v) => updateField("investigacion.investigacion.kpis.tasa_finalizacion_pct", v)}
            />
            <Field
              label="Meta de productos"
              type="number"
              value={getByPath(formData, "investigacion.investigacion.kpis.meta_productos")}
              onChange={(v) => updateField("investigacion.investigacion.kpis.meta_productos", v)}
            />
          </div>
        </Section>

        <Section title="Investigación · Proyectos institucionales">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.investigacion.proyectos_institucionales", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                  <Field
                    label="Proyecto"
                    value={item.proyecto}
                    onChange={(v) =>
                      updateField(`investigacion.investigacion.proyectos_institucionales.${index}.proyecto`, v)
                    }
                  />
                  <Field
                    label="Unidad"
                    value={item.unidad}
                    onChange={(v) =>
                      updateField(`investigacion.investigacion.proyectos_institucionales.${index}.unidad`, v)
                    }
                  />
                  <Field
                    label="Investigador"
                    value={item.investigador}
                    onChange={(v) =>
                      updateField(`investigacion.investigacion.proyectos_institucionales.${index}.investigador`, v)
                    }
                  />
                  <Field
                    label="Estado"
                    value={item.estado}
                    onChange={(v) =>
                      updateField(`investigacion.investigacion.proyectos_institucionales.${index}.estado`, v)
                    }
                  />
                  <Field
                    label="Presupuesto gastado"
                    type="number"
                    value={item.presupuesto_gastado}
                    onChange={(v) =>
                      updateField(
                        `investigacion.investigacion.proyectos_institucionales.${index}.presupuesto_gastado`,
                        v
                      )
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("investigacion.investigacion.proyectos_institucionales", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar proyecto
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.investigacion.proyectos_institucionales", {
                  proyecto: "",
                  unidad: "",
                  investigador: "",
                  estado: "",
                  presupuesto_gastado: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar proyecto
            </button>
          </div>
        </Section>

        <Section title="Ejecución financiera · Ejecución mensual">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.ejecucion_financiera.ejecucion_mensual_consolidada", []).map(
              (item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4"
                >
                  <div className="md:col-span-4">
                    <Field
                      label="Mes"
                      value={item.mes}
                      onChange={(v) =>
                        updateField(
                          `investigacion.ejecucion_financiera.ejecucion_mensual_consolidada.${index}.mes`,
                          v
                        )
                      }
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Asignado"
                      type="number"
                      value={item.asignado}
                      onChange={(v) =>
                        updateField(
                          `investigacion.ejecucion_financiera.ejecucion_mensual_consolidada.${index}.asignado`,
                          v
                        )
                      }
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Ejecutado"
                      type="number"
                      value={item.ejecutado}
                      onChange={(v) =>
                        updateField(
                          `investigacion.ejecucion_financiera.ejecucion_mensual_consolidada.${index}.ejecutado`,
                          v
                        )
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() =>
                        removeItem("investigacion.ejecucion_financiera.ejecucion_mensual_consolidada", index)
                      }
                      className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.ejecucion_financiera.ejecucion_mensual_consolidada", {
                  mes: "",
                  asignado: 0,
                  ejecutado: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar mes
            </button>
          </div>
        </Section>

        <Section title="Ejecución financiera · Totales">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Asignado total"
              type="number"
              value={getByPath(formData, "investigacion.ejecucion_financiera.totales.asignado_total")}
              onChange={(v) => updateField("investigacion.ejecucion_financiera.totales.asignado_total", v)}
            />
            <Field
              label="Ejecutado total"
              type="number"
              value={getByPath(formData, "investigacion.ejecucion_financiera.totales.ejecutado_total")}
              onChange={(v) => updateField("investigacion.ejecucion_financiera.totales.ejecutado_total", v)}
            />
          </div>
        </Section>

        <Section title="Revista Integración · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Números publicados"
              type="number"
              value={getByPath(formData, "investigacion.revista_integracion.kpis.numeros_publicados")}
              onChange={(v) => updateField("investigacion.revista_integracion.kpis.numeros_publicados", v)}
            />
            <Field
              label="Artículos en revisión"
              type="number"
              value={getByPath(formData, "investigacion.revista_integracion.kpis.articulos_en_revision")}
              onChange={(v) => updateField("investigacion.revista_integracion.kpis.articulos_en_revision", v)}
            />
            <Field
              label="Días para cierre"
              type="number"
              value={getByPath(formData, "investigacion.revista_integracion.kpis.dias_para_cierre")}
              onChange={(v) => updateField("investigacion.revista_integracion.kpis.dias_para_cierre", v)}
            />
          </div>
        </Section>

        <Section title="Revista Integración · Seguimiento editorial anual">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.revista_integracion.seguimiento_editorial_anual", []).map(
              (item, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                    <Field
                      label="Título"
                      value={item.title}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.seguimiento_editorial_anual.${index}.title`, v)
                      }
                    />
                    <Field
                      label="Meta"
                      value={item.meta}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.seguimiento_editorial_anual.${index}.meta`, v)
                      }
                    />
                    <SelectField
                      label="Estado"
                      value={item.status}
                      options={["Publicado", "En proceso"]}
                      onChange={(v) =>
                        updateField(
                          `investigacion.revista_integracion.seguimiento_editorial_anual.${index}.status`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Porcentaje"
                      type="number"
                      value={item.pct}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.seguimiento_editorial_anual.${index}.pct`, v)
                      }
                    />
                    <SelectField
                      label="Tono"
                      value={item.tone}
                      options={["green", "blue", "purple", "cyan"]}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.seguimiento_editorial_anual.${index}.tone`, v)
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeItem("investigacion.revista_integracion.seguimiento_editorial_anual", index)
                    }
                    className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar seguimiento
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.revista_integracion.seguimiento_editorial_anual", {
                  title: "",
                  meta: "",
                  status: "En proceso",
                  pct: 0,
                  tone: "blue",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar seguimiento
            </button>
          </div>
        </Section>

        <Section title="Revista Integración · KPIs de calidad editorial">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.revista_integracion.kpis_calidad_editorial", []).map(
              (item, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field
                      label="Etiqueta"
                      value={item.label}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.kpis_calidad_editorial.${index}.label`, v)
                      }
                    />
                    <Field
                      label="Valor"
                      value={item.value}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.kpis_calidad_editorial.${index}.value`, v)
                      }
                    />
                    <SelectField
                      label="Tono"
                      value={item.tone}
                      options={["blue", "purple", "cyan", "green"]}
                      onChange={(v) =>
                        updateField(`investigacion.revista_integracion.kpis_calidad_editorial.${index}.tone`, v)
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem("investigacion.revista_integracion.kpis_calidad_editorial", index)}
                    className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar KPI
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.revista_integracion.kpis_calidad_editorial", {
                  label: "",
                  value: "",
                  tone: "blue",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar KPI
            </button>
          </div>
        </Section>

        <Section title="Convenios · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Total convenios"
              type="number"
              value={getByPath(formData, "investigacion.convenios.kpis.total_convenios")}
              onChange={(v) => updateField("investigacion.convenios.kpis.total_convenios", v)}
            />
            <Field
              label="Vigentes"
              type="number"
              value={getByPath(formData, "investigacion.convenios.kpis.vigentes")}
              onChange={(v) => updateField("investigacion.convenios.kpis.vigentes", v)}
            />
            <Field
              label="Internacionales"
              type="number"
              value={getByPath(formData, "investigacion.convenios.kpis.internacionales")}
              onChange={(v) => updateField("investigacion.convenios.kpis.internacionales", v)}
            />
            <Field
              label="Actividades activas"
              type="number"
              value={getByPath(formData, "investigacion.convenios.kpis.actividades_activas")}
              onChange={(v) => updateField("investigacion.convenios.kpis.actividades_activas", v)}
            />
          </div>
        </Section>

        <Section title="Convenios · Registro de instituciones contraparte">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.convenios.registro_instituciones_contraparte", []).map(
              (item, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <Field
                      label="Institución"
                      value={item.institucion}
                      onChange={(v) =>
                        updateField(`investigacion.convenios.registro_instituciones_contraparte.${index}.institucion`, v)
                      }
                    />
                    <SelectField
                      label="Tipo"
                      value={item.tipo}
                      options={["Nacional", "Internacional"]}
                      onChange={(v) =>
                        updateField(`investigacion.convenios.registro_instituciones_contraparte.${index}.tipo`, v)
                      }
                    />
                    <Field
                      label="Vencimiento"
                      value={item.vencimiento}
                      onChange={(v) =>
                        updateField(
                          `investigacion.convenios.registro_instituciones_contraparte.${index}.vencimiento`,
                          v
                        )
                      }
                    />
                    <SelectField
                      label="Estado"
                      value={item.estado}
                      options={["Vigente", "Vencido", "Por vencer"]}
                      onChange={(v) =>
                        updateField(`investigacion.convenios.registro_instituciones_contraparte.${index}.estado`, v)
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeItem("investigacion.convenios.registro_instituciones_contraparte", index)
                    }
                    className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar convenio
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.convenios.registro_instituciones_contraparte", {
                  institucion: "",
                  tipo: "Nacional",
                  vencimiento: "",
                  estado: "Vigente",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar convenio
            </button>
          </div>
        </Section>

        <Section title="CITAM · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Proyectos"
              type="number"
              value={getByPath(formData, "investigacion.citam.kpis.proyectos")}
              onChange={(v) => updateField("investigacion.citam.kpis.proyectos", v)}
            />
            <Field
              label="Transferencias"
              type="number"
              value={getByPath(formData, "investigacion.citam.kpis.transferencias")}
              onChange={(v) => updateField("investigacion.citam.kpis.transferencias", v)}
            />
            <Field
              label="Beneficiarios"
              type="number"
              value={getByPath(formData, "investigacion.citam.kpis.beneficiarios")}
              onChange={(v) => updateField("investigacion.citam.kpis.beneficiarios", v)}
            />
            <Field
              label="Ejecución mensual (%)"
              type="number"
              value={getByPath(formData, "investigacion.citam.kpis.ejecucion_mensual_pct")}
              onChange={(v) => updateField("investigacion.citam.kpis.ejecucion_mensual_pct", v)}
            />
          </div>
        </Section>

        <Section title="CITAM · Monitoreo de proyectos">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.citam.monitoreo_proyectos_aplicados_experimentales", []).map(
              (item, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <Field
                      label="Proyecto"
                      value={item.proyecto}
                      onChange={(v) =>
                        updateField(
                          `investigacion.citam.monitoreo_proyectos_aplicados_experimentales.${index}.proyecto`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Tipo"
                      value={item.tipo}
                      onChange={(v) =>
                        updateField(
                          `investigacion.citam.monitoreo_proyectos_aplicados_experimentales.${index}.tipo`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Asignado"
                      type="number"
                      value={item.asignado}
                      onChange={(v) =>
                        updateField(
                          `investigacion.citam.monitoreo_proyectos_aplicados_experimentales.${index}.asignado`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Ejecutado"
                      type="number"
                      value={item.ejecutado}
                      onChange={(v) =>
                        updateField(
                          `investigacion.citam.monitoreo_proyectos_aplicados_experimentales.${index}.ejecutado`,
                          v
                        )
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeItem("investigacion.citam.monitoreo_proyectos_aplicados_experimentales", index)
                    }
                    className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar proyecto
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.citam.monitoreo_proyectos_aplicados_experimentales", {
                  proyecto: "",
                  tipo: "",
                  asignado: 0,
                  ejecutado: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar proyecto
            </button>
          </div>
        </Section>

        <Section title="CIDI · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Proyectos"
              type="number"
              value={getByPath(formData, "investigacion.cidi.kpis.proyectos")}
              onChange={(v) => updateField("investigacion.cidi.kpis.proyectos", v)}
            />
            <Field
              label="Transferencias"
              type="number"
              value={getByPath(formData, "investigacion.cidi.kpis.transferencias")}
              onChange={(v) => updateField("investigacion.cidi.kpis.transferencias", v)}
            />
            <Field
              label="Beneficiarios"
              type="number"
              value={getByPath(formData, "investigacion.cidi.kpis.beneficiarios")}
              onChange={(v) => updateField("investigacion.cidi.kpis.beneficiarios", v)}
            />
            <Field
              label="Ejecución mensual (%)"
              type="number"
              value={getByPath(formData, "investigacion.cidi.kpis.ejecucion_mensual_pct")}
              onChange={(v) => updateField("investigacion.cidi.kpis.ejecucion_mensual_pct", v)}
            />
          </div>
        </Section>

        <Section title="CIDI · Monitoreo de proyectos">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.cidi.monitoreo_proyectos_aplicados_experimentales", []).map(
              (item, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <Field
                      label="Proyecto"
                      value={item.proyecto}
                      onChange={(v) =>
                        updateField(
                          `investigacion.cidi.monitoreo_proyectos_aplicados_experimentales.${index}.proyecto`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Tipo"
                      value={item.tipo}
                      onChange={(v) =>
                        updateField(
                          `investigacion.cidi.monitoreo_proyectos_aplicados_experimentales.${index}.tipo`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Asignado"
                      type="number"
                      value={item.asignado}
                      onChange={(v) =>
                        updateField(
                          `investigacion.cidi.monitoreo_proyectos_aplicados_experimentales.${index}.asignado`,
                          v
                        )
                      }
                    />
                    <Field
                      label="Ejecutado"
                      type="number"
                      value={item.ejecutado}
                      onChange={(v) =>
                        updateField(
                          `investigacion.cidi.monitoreo_proyectos_aplicados_experimentales.${index}.ejecutado`,
                          v
                        )
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeItem("investigacion.cidi.monitoreo_proyectos_aplicados_experimentales", index)
                    }
                    className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar proyecto
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.cidi.monitoreo_proyectos_aplicados_experimentales", {
                  proyecto: "",
                  tipo: "",
                  asignado: 0,
                  ejecutado: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar proyecto
            </button>
          </div>
        </Section>

        <Section title="Acreditación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Indicadores totales"
              type="number"
              value={getByPath(formData, "investigacion.acreditacion.kpis.indicadores_totales_count")}
              onChange={(v) => updateField("investigacion.acreditacion.kpis.indicadores_totales_count", v)}
            />
            <Field
              label="Cumplimiento global (%)"
              type="number"
              value={getByPath(formData, "investigacion.acreditacion.kpis.cumplimiento_global_pct")}
              onChange={(v) => updateField("investigacion.acreditacion.kpis.cumplimiento_global_pct", v)}
            />
            <Field
              label="Alertas"
              type="number"
              value={getByPath(formData, "investigacion.acreditacion.kpis.alertas_count")}
              onChange={(v) => updateField("investigacion.acreditacion.kpis.alertas_count", v)}
            />
          </div>
        </Section>

        <Section title="Acreditación · Matriz">
          <div className="space-y-4">
            {getByPath(formData, "investigacion.acreditacion.matriz.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field
                    label="Dimensión"
                    value={row.dimension}
                    onChange={(v) =>
                      updateField(`investigacion.acreditacion.matriz.rows.${index}.dimension`, v)
                    }
                  />
                  <Field
                    label="Criterio"
                    value={row.criterio}
                    onChange={(v) =>
                      updateField(`investigacion.acreditacion.matriz.rows.${index}.criterio`, v)
                    }
                  />
                  <Field
                    label="Indicador"
                    value={row.indicador}
                    onChange={(v) =>
                      updateField(`investigacion.acreditacion.matriz.rows.${index}.indicador`, v)
                    }
                  />
                  <SelectField
                    label="Tipo asociación"
                    value={row.asocType}
                    options={["Proy", "Prod", "Conv"]}
                    onChange={(v) =>
                      updateField(`investigacion.acreditacion.matriz.rows.${index}.asocType`, v)
                    }
                  />
                  <Field
                    label="Asociación"
                    value={row.asociacion}
                    onChange={(v) =>
                      updateField(`investigacion.acreditacion.matriz.rows.${index}.asociacion`, v)
                    }
                  />
                  <SelectField
                    label="Estado"
                    value={row.estado}
                    options={["Cumple", "En Proceso", "No Cumple"]}
                    onChange={(v) =>
                      updateField(`investigacion.acreditacion.matriz.rows.${index}.estado`, v)
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("investigacion.acreditacion.matriz.rows", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("investigacion.acreditacion.matriz.rows", {
                  dimension: "",
                  criterio: "",
                  indicador: "",
                  asocType: "Proy",
                  asociacion: "",
                  estado: "Cumple",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar fila
            </button>
          </div>
        </Section>

        {jsonPreview && (
          <Section title="Vista previa del JSON" defaultOpen={true}>
            <pre className="overflow-auto rounded-2xl bg-slate-900 text-slate-100 p-4 text-sm whitespace-pre-wrap">
              {payload}
            </pre>
          </Section>
        )}
      </div>
    </div>
  );
}