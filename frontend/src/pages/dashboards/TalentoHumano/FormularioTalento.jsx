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
  talento_humano: {
    overview: {
      kpis: {
        total_colaboradores: 0,
        eficiencia_formativa_pct: 0,
        desempenio_promedio: 0,
        acreditacion_pct: 0,
      },
      resumen_dimension_3_planta_rotacion: [],
      composicion_institucional: {
        segments: [],
      },
    },

    capacitacion: {
      cumplimiento_mensual: [],
      registro_formacion_continua: [],
    },

    desempenio: {
      distribucion_desempenio: [],
      calificacion_promedio_institucional: 0,
      kpis: {
        aumento_salarial_anual_pct: 0,
        salario_promedio_usd: 0,
      },
    },

    rotacion: {
      estadisticas_planta_docente: {
        tipo_contratacion: [],
        grados_academicos: [],
      },
      perfil_sociodemografico: {
        resumen: [],
        personal_discapacidad: [],
        edades_distribucion: [],
      },
      movilidad_mensual: {
        ingresos: {
          total: 0,
          detalle: [],
        },
        bajas: {
          total: 0,
          detalle: [],
        },
      },
      desglose_nuevos_ingresos: {
        facultades: [],
        direcciones: [],
        unidades: [],
      },
    },

    reclutamiento: {
      kpis: {
        tiempo_promedio_contratacion_dias: 0,
        vacantes_cubiertas_pct: 0,
        candidatos_por_vacante: 0,
        contrataciones_internas_pct: 0,
        contrataciones_externas_pct: 0,
      },
    },

    seguridad: {
      kpis: {
        tasa_accidentes_laborales: 0,
        dias_sin_accidente_incapacitante: 0,
        incidentes_reportados: 0,
        capacitacion_seguridad_pct: 0,
        personas_capacitadas: 0,
        horas_promedio_capacitacion: 0,
        inspecciones_realizadas: 0,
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

export default function FormularioTalentoHumano() {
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

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/talento`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de talento humano.");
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

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/talento`, {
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

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">
              Formulario de Talento Humano
            </h1>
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

        <Section title="Overview · KPIs" defaultOpen={true}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Total colaboradores"
              type="number"
              value={getByPath(formData, "talento_humano.overview.kpis.total_colaboradores")}
              onChange={(v) => updateField("talento_humano.overview.kpis.total_colaboradores", v)}
            />
            <Field
              label="Eficiencia formativa (%)"
              type="number"
              value={getByPath(formData, "talento_humano.overview.kpis.eficiencia_formativa_pct")}
              onChange={(v) => updateField("talento_humano.overview.kpis.eficiencia_formativa_pct", v)}
            />
            <Field
              label="Desempeño promedio"
              type="number"
              value={getByPath(formData, "talento_humano.overview.kpis.desempenio_promedio")}
              onChange={(v) => updateField("talento_humano.overview.kpis.desempenio_promedio", v)}
            />
            <Field
              label="Acreditación (%)"
              type="number"
              value={getByPath(formData, "talento_humano.overview.kpis.acreditacion_pct")}
              onChange={(v) => updateField("talento_humano.overview.kpis.acreditacion_pct", v)}
            />
          </div>
        </Section>

        <Section title="Overview · Resumen planta y rotación">
          <div className="space-y-4">
            {getByPath(formData, "talento_humano.overview.resumen_dimension_3_planta_rotacion", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) =>
                      updateField(`talento_humano.overview.resumen_dimension_3_planta_rotacion.${index}.label`, v)
                    }
                  />
                  <Field
                    label="Valor"
                    value={item.value}
                    onChange={(v) =>
                      updateField(`talento_humano.overview.resumen_dimension_3_planta_rotacion.${index}.value`, v)
                    }
                  />
                  <Field
                    label="Clase CSS"
                    value={item.valueClass || ""}
                    onChange={(v) =>
                      updateField(`talento_humano.overview.resumen_dimension_3_planta_rotacion.${index}.valueClass`, v)
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeItem("talento_humano.overview.resumen_dimension_3_planta_rotacion", index)
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("talento_humano.overview.resumen_dimension_3_planta_rotacion", {
                  label: "",
                  value: "",
                  valueClass: "",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar fila
            </button>
          </div>
        </Section>

        <Section title="Overview · Composición institucional">
          <div className="space-y-4">
            {getByPath(formData, "talento_humano.overview.composicion_institucional.segments", []).map((segment, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-4">
                  <Field
                    label="Etiqueta"
                    value={segment.label}
                    onChange={(v) =>
                      updateField(`talento_humano.overview.composicion_institucional.segments.${index}.label`, v)
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    type="number"
                    value={segment.value}
                    onChange={(v) =>
                      updateField(`talento_humano.overview.composicion_institucional.segments.${index}.value`, v)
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
                        `talento_humano.overview.composicion_institucional.segments.${index}.color`,
                        e.target.value
                      )
                    }
                    className="w-full h-12 rounded-xl border border-slate-300 cursor-pointer"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() =>
                      removeItem("talento_humano.overview.composicion_institucional.segments", index)
                    }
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
                addItem("talento_humano.overview.composicion_institucional.segments", {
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

        <Section title="Capacitacion · Cumplimiento mensual">
          <div className="space-y-4">
            {getByPath(formData, "talento_humano.capacitacion.cumplimiento_mensual", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field
                    label="Mes"
                    value={item.label}
                    onChange={(v) =>
                      updateField(`talento_humano.capacitacion.cumplimiento_mensual.${index}.label`, v)
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    type="number"
                    value={item.value}
                    onChange={(v) =>
                      updateField(`talento_humano.capacitacion.cumplimiento_mensual.${index}.value`, v)
                    }
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem("talento_humano.capacitacion.cumplimiento_mensual", index)}
                    className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    X
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("talento_humano.capacitacion.cumplimiento_mensual", {
                  label: "",
                  value: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar mes
            </button>
          </div>
        </Section>

        <Section title="Capacitacion · Registro de formación continua">
          <div className="space-y-4">
            {getByPath(formData, "talento_humano.capacitacion.registro_formacion_continua", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) =>
                      updateField(`talento_humano.capacitacion.registro_formacion_continua.${index}.label`, v)
                    }
                  />
                  <Field
                    label="Valor"
                    type="number"
                    value={item.value}
                    onChange={(v) =>
                      updateField(`talento_humano.capacitacion.registro_formacion_continua.${index}.value`, v)
                    }
                  />
                  <SelectField
                    label="Tono"
                    value={item.tone || "normal"}
                    options={["normal", "danger"]}
                    onChange={(v) =>
                      updateField(`talento_humano.capacitacion.registro_formacion_continua.${index}.tone`, v)
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeItem("talento_humano.capacitacion.registro_formacion_continua", index)
                  }
                  className="mt-4 rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("talento_humano.capacitacion.registro_formacion_continua", {
                  label: "",
                  value: 0,
                  tone: "normal",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar registro
            </button>
          </div>
        </Section>

        <Section title="Desempeño · Distribución del desempeño">
          <div className="space-y-4">
            {getByPath(formData, "talento_humano.desempenio.distribucion_desempenio", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) =>
                      updateField(`talento_humano.desempenio.distribucion_desempenio.${index}.label`, v)
                    }
                  />
                  <Field
                    label="Porcentaje"
                    type="number"
                    value={item.pct}
                    onChange={(v) =>
                      updateField(`talento_humano.desempenio.distribucion_desempenio.${index}.pct`, v)
                    }
                  />
                  <Field
                    label="Clase color"
                    value={item.color}
                    onChange={(v) =>
                      updateField(`talento_humano.desempenio.distribucion_desempenio.${index}.color`, v)
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("talento_humano.desempenio.distribucion_desempenio", index)}
                  className="mt-4 rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar nivel
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("talento_humano.desempenio.distribucion_desempenio", {
                  label: "",
                  pct: 0,
                  color: "bg-blue-600",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar nivel
            </button>
          </div>
        </Section>

        <Section title="Desempeño · KPIs y promedio">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Calificación promedio institucional"
              type="number"
              value={getByPath(formData, "talento_humano.desempenio.calificacion_promedio_institucional")}
              onChange={(v) =>
                updateField("talento_humano.desempenio.calificacion_promedio_institucional", v)
              }
            />
            <Field
              label="Aumento salarial anual (%)"
              type="number"
              value={getByPath(formData, "talento_humano.desempenio.kpis.aumento_salarial_anual_pct")}
              onChange={(v) =>
                updateField("talento_humano.desempenio.kpis.aumento_salarial_anual_pct", v)
              }
            />
            <Field
              label="Salario promedio (USD)"
              type="number"
              value={getByPath(formData, "talento_humano.desempenio.kpis.salario_promedio_usd")}
              onChange={(v) =>
                updateField("talento_humano.desempenio.kpis.salario_promedio_usd", v)
              }
            />
          </div>
        </Section>

        <Section title="Rotacion · Estadísticas planta docente">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Tipo de contratación</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.estadisticas_planta_docente.tipo_contratacion", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Etiqueta"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.estadisticas_planta_docente.tipo_contratacion.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.estadisticas_planta_docente.tipo_contratacion.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.estadisticas_planta_docente.tipo_contratacion", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.estadisticas_planta_docente.tipo_contratacion", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar tipo
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Grados académicos</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.estadisticas_planta_docente.grados_academicos", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Grado"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.estadisticas_planta_docente.grados_academicos.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.estadisticas_planta_docente.grados_academicos.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.estadisticas_planta_docente.grados_academicos", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.estadisticas_planta_docente.grados_academicos", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar grado
                </button>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Rotacion · Perfil sociodemográfico">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Resumen</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.perfil_sociodemografico.resumen", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Etiqueta"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.perfil_sociodemografico.resumen.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.perfil_sociodemografico.resumen.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.perfil_sociodemografico.resumen", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.perfil_sociodemografico.resumen", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar fila
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Personal con discapacidad</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.perfil_sociodemografico.personal_discapacidad", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Etiqueta"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.perfil_sociodemografico.personal_discapacidad.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.perfil_sociodemografico.personal_discapacidad.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.perfil_sociodemografico.personal_discapacidad", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.perfil_sociodemografico.personal_discapacidad", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar fila
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Distribución de edades</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.perfil_sociodemografico.edades_distribucion", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Rango"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.perfil_sociodemografico.edades_distribucion.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.perfil_sociodemografico.edades_distribucion.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.perfil_sociodemografico.edades_distribucion", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.perfil_sociodemografico.edades_distribucion", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar rango
                </button>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Rotacion · Movilidad mensual">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Total ingresos"
                type="number"
                value={getByPath(formData, "talento_humano.rotacion.movilidad_mensual.ingresos.total")}
                onChange={(v) =>
                  updateField("talento_humano.rotacion.movilidad_mensual.ingresos.total", v)
                }
              />
              <Field
                label="Total bajas"
                type="number"
                value={getByPath(formData, "talento_humano.rotacion.movilidad_mensual.bajas.total")}
                onChange={(v) =>
                  updateField("talento_humano.rotacion.movilidad_mensual.bajas.total", v)
                }
              />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Detalle de ingresos</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.movilidad_mensual.ingresos.detalle", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Etiqueta"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.movilidad_mensual.ingresos.detalle.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.movilidad_mensual.ingresos.detalle.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.movilidad_mensual.ingresos.detalle", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.movilidad_mensual.ingresos.detalle", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar detalle
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Detalle de bajas</h3>
              <div className="space-y-4">
                {getByPath(formData, "talento_humano.rotacion.movilidad_mensual.bajas.detalle", []).map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                    <div className="md:col-span-8">
                      <Field
                        label="Etiqueta"
                        value={item.label}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.movilidad_mensual.bajas.detalle.${index}.label`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <Field
                        label="Valor"
                        type="number"
                        value={item.value}
                        onChange={(v) =>
                          updateField(`talento_humano.rotacion.movilidad_mensual.bajas.detalle.${index}.value`, v)
                        }
                      />
                    </div>
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          removeItem("talento_humano.rotacion.movilidad_mensual.bajas.detalle", index)
                        }
                        className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    addItem("talento_humano.rotacion.movilidad_mensual.bajas.detalle", {
                      label: "",
                      value: 0,
                    })
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Agregar detalle
                </button>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Rotacion · Desglose de nuevos ingresos">
          <div className="space-y-6">
            {[
              ["facultades", "Facultades"],
              ["direcciones", "Direcciones"],
              ["unidades", "Unidades"],
            ].map(([key, title]) => (
              <div key={key}>
                <h3 className="text-lg font-bold text-slate-800 mb-4">{title}</h3>
                <div className="space-y-4">
                  {getByPath(formData, `talento_humano.rotacion.desglose_nuevos_ingresos.${key}`, []).map((item, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                      <div className="md:col-span-8">
                        <Field
                          label="Etiqueta"
                          value={item.label}
                          onChange={(v) =>
                            updateField(`talento_humano.rotacion.desglose_nuevos_ingresos.${key}.${index}.label`, v)
                          }
                        />
                      </div>
                      <div className="md:col-span-3">
                        <Field
                          label="Valor"
                          type="number"
                          value={item.value}
                          onChange={(v) =>
                            updateField(`talento_humano.rotacion.desglose_nuevos_ingresos.${key}.${index}.value`, v)
                          }
                        />
                      </div>
                      <div className="md:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(`talento_humano.rotacion.desglose_nuevos_ingresos.${key}`, index)
                          }
                          className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                        >
                          X
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addItem(`talento_humano.rotacion.desglose_nuevos_ingresos.${key}`, {
                        label: "",
                        value: 0,
                      })
                    }
                    className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
                  >
                    Agregar fila
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Reclutamiento · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            <Field
              label="Tiempo promedio de contratación (días)"
              type="number"
              value={getByPath(formData, "talento_humano.reclutamiento.kpis.tiempo_promedio_contratacion_dias")}
              onChange={(v) =>
                updateField("talento_humano.reclutamiento.kpis.tiempo_promedio_contratacion_dias", v)
              }
            />
            <Field
              label="Vacantes cubiertas (%)"
              type="number"
              value={getByPath(formData, "talento_humano.reclutamiento.kpis.vacantes_cubiertas_pct")}
              onChange={(v) =>
                updateField("talento_humano.reclutamiento.kpis.vacantes_cubiertas_pct", v)
              }
            />
            <Field
              label="Candidatos por vacante"
              type="number"
              value={getByPath(formData, "talento_humano.reclutamiento.kpis.candidatos_por_vacante")}
              onChange={(v) =>
                updateField("talento_humano.reclutamiento.kpis.candidatos_por_vacante", v)
              }
            />
            <Field
              label="Contrataciones internas (%)"
              type="number"
              value={getByPath(formData, "talento_humano.reclutamiento.kpis.contrataciones_internas_pct")}
              onChange={(v) =>
                updateField("talento_humano.reclutamiento.kpis.contrataciones_internas_pct", v)
              }
            />
            <Field
              label="Contrataciones externas (%)"
              type="number"
              value={getByPath(formData, "talento_humano.reclutamiento.kpis.contrataciones_externas_pct")}
              onChange={(v) =>
                updateField("talento_humano.reclutamiento.kpis.contrataciones_externas_pct", v)
              }
            />
          </div>
        </Section>

        <Section title="Seguridad · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Tasa de accidentes laborales"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.tasa_accidentes_laborales")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.tasa_accidentes_laborales", v)
              }
            />
            <Field
              label="Días sin accidente incapacitante"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.dias_sin_accidente_incapacitante")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.dias_sin_accidente_incapacitante", v)
              }
            />
            <Field
              label="Incidentes reportados"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.incidentes_reportados")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.incidentes_reportados", v)
              }
            />
            <Field
              label="Capacitación de seguridad (%)"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.capacitacion_seguridad_pct")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.capacitacion_seguridad_pct", v)
              }
            />
            <Field
              label="Personas capacitadas"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.personas_capacitadas")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.personas_capacitadas", v)
              }
            />
            <Field
              label="Horas promedio de capacitación"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.horas_promedio_capacitacion")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.horas_promedio_capacitacion", v)
              }
            />
            <Field
              label="Inspecciones realizadas"
              type="number"
              value={getByPath(formData, "talento_humano.seguridad.kpis.inspecciones_realizadas")}
              onChange={(v) =>
                updateField("talento_humano.seguridad.kpis.inspecciones_realizadas", v)
              }
            />
          </div>
        </Section>

        <Section title="Acreditacion · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Indicadores totales"
              type="number"
              value={getByPath(formData, "talento_humano.acreditacion.kpis.indicadores_totales_count")}
              onChange={(v) =>
                updateField("talento_humano.acreditacion.kpis.indicadores_totales_count", v)
              }
            />
            <Field
              label="Cumplimiento global (%)"
              type="number"
              value={getByPath(formData, "talento_humano.acreditacion.kpis.cumplimiento_global_pct")}
              onChange={(v) =>
                updateField("talento_humano.acreditacion.kpis.cumplimiento_global_pct", v)
              }
            />
            <Field
              label="Alertas"
              type="number"
              value={getByPath(formData, "talento_humano.acreditacion.kpis.alertas_count")}
              onChange={(v) =>
                updateField("talento_humano.acreditacion.kpis.alertas_count", v)
              }
            />
          </div>
        </Section>

        <Section title="Acreditacion · Matriz">
          <div className="space-y-4">
            {getByPath(formData, "talento_humano.acreditacion.matriz.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field
                    label="Dimensión"
                    value={row.dimension}
                    onChange={(v) =>
                      updateField(`talento_humano.acreditacion.matriz.rows.${index}.dimension`, v)
                    }
                  />
                  <Field
                    label="Criterio"
                    value={row.criterio}
                    onChange={(v) =>
                      updateField(`talento_humano.acreditacion.matriz.rows.${index}.criterio`, v)
                    }
                  />
                  <Field
                    label="Indicador"
                    value={row.indicador}
                    onChange={(v) =>
                      updateField(`talento_humano.acreditacion.matriz.rows.${index}.indicador`, v)
                    }
                  />
                  <SelectField
                    label="Tipo asociación"
                    value={row.asocType}
                    options={["Proy", "Prod", "Conv"]}
                    onChange={(v) =>
                      updateField(`talento_humano.acreditacion.matriz.rows.${index}.asocType`, v)
                    }
                  />
                  <Field
                    label="Asociación"
                    value={row.asociacion}
                    onChange={(v) =>
                      updateField(`talento_humano.acreditacion.matriz.rows.${index}.asociacion`, v)
                    }
                  />
                  <SelectField
                    label="Estado"
                    value={row.estado}
                    options={["Cumple", "En Proceso", "No Cumple"]}
                    onChange={(v) =>
                      updateField(`talento_humano.acreditacion.matriz.rows.${index}.estado`, v)
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("talento_humano.acreditacion.matriz.rows", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("talento_humano.acreditacion.matriz.rows", {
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