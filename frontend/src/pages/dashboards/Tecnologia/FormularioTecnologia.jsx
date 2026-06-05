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
  tecnologia: {
    overview: {
      kpis: {
        matricula_total: 0,
        tasa_graduacion_pct: 0,
        movilidad_estudiantes_count: 0,
        ratio_equipo_estudiante: "",
        plataformas_activas_count: 0,
        internet_promedio_usuario_mbps: 0,
      },
      eficiencia_recursos: {
        uso_plataformas_pct: 0,
        cobertura_wifi_pct: 0,
      },
      distribucion_usuarios: {
        total: 0,
        segments: [],
      },
      indicadores_clave: [],
    },

    estudiantes: {
      graduacion: {
        kpis: {
          tasa_graduacion_pct: 0,
          total_graduados_anio: 0,
          tiempo_promedio_anios: 0,
          programas_count: 0,
        },
        graduados_por_facultad: [],
        cohorte_historica: [],
      },

      admision_matricula: {
        matricula_total_activa: 0,
        variacion_interanual_pct: 0,
        tasa_admision_pct: 0,
        admitidos: 0,
        postulantes: 0,
        admision_bars: [],
        matricula_por_facultad: [],
      },

      movilidad_internacional: {
        kpis: {
          estudiantes_movilidad: 0,
          paises_destino: 0,
          programas_activos: 0,
          tasa_participacion_pct: 0,
        },
        movilidad_por_programa: [],
      },
    },

    infraestructura: {
      recursos_tecnologicos: {
        kpis: {
          ratio_equipo_estudiante: "",
          ratio_equipo_docente: "",
          ratio_equipo_investigador: "",
          total_equipos_computo: 0,
        },
        equipos_bars: [],
      },

      plataformas_digitales: {
        kpis: {
          plataformas_activas: 0,
          cursos_virtualizados_pct: 0,
          disponibilidad_sistema_pct: 0,
        },
      },

      conectividad_internet: {
        kpis: {
          ancho_banda_total: "",
          promedio_usuario: "",
          cobertura_wifi_pct: 0,
        },
        distribucion_unidad_academica: [],
        promedio_disponibilidad_servicio_pct: 0,
        promedio_disponibilidad_periodo: "",
        disponibilidad_bars: [],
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

export default function FormularioTecnologia() {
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

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/tecnologia`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de tecnología.");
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

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/tecnologia`, {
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
    a.download = "Tecnologia.json";
    a.click();
    URL.revokeObjectURL(url);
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

    const segmentosUsuarios = getByPath(
        formData,
        "tecnologia.overview.distribucion_usuarios.segments",
        []
    );

    const totalUsuarios = segmentosUsuarios.reduce(
        (acc, item) => acc + (Number(item.value) || 0),
        0
    );

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Formulario de Tecnología</h1>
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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Field label="Matrícula total" type="number" value={getByPath(formData, "tecnologia.overview.kpis.matricula_total")} onChange={(v) => updateField("tecnologia.overview.kpis.matricula_total", v)} />
            <Field label="Tasa de graduación (%)" type="number" value={getByPath(formData, "tecnologia.overview.kpis.tasa_graduacion_pct")} onChange={(v) => updateField("tecnologia.overview.kpis.tasa_graduacion_pct", v)} />
            <Field label="Movilidad estudiantes" type="number" value={getByPath(formData, "tecnologia.overview.kpis.movilidad_estudiantes_count")} onChange={(v) => updateField("tecnologia.overview.kpis.movilidad_estudiantes_count", v)} />
            <Field label="Ratio equipo-estudiante" value={getByPath(formData, "tecnologia.overview.kpis.ratio_equipo_estudiante")} onChange={(v) => updateField("tecnologia.overview.kpis.ratio_equipo_estudiante", v)} />
            <Field label="Plataformas activas" type="number" value={getByPath(formData, "tecnologia.overview.kpis.plataformas_activas_count")} onChange={(v) => updateField("tecnologia.overview.kpis.plataformas_activas_count", v)} />
            <Field label="Internet promedio usuario (Mbps)" type="number" value={getByPath(formData, "tecnologia.overview.kpis.internet_promedio_usuario_mbps")} onChange={(v) => updateField("tecnologia.overview.kpis.internet_promedio_usuario_mbps", v)} />
          </div>
        </Section>

        <Section title="Overview · Indicadores clave">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.overview.indicadores_clave", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Field label="Indicador" value={item.indicador} onChange={(v) => updateField(`tecnologia.overview.indicadores_clave.${index}.indicador`, v)} />
                  <Field label="Dimensión" value={item.dimension} onChange={(v) => updateField(`tecnologia.overview.indicadores_clave.${index}.dimension`, v)} />
                  <Field label="Valor" value={item.valor} onChange={(v) => updateField(`tecnologia.overview.indicadores_clave.${index}.valor`, v)} />
                  <SelectField label="Estado" value={item.estado} options={["cumple", "proceso", "nocumple"]} onChange={(v) => updateField(`tecnologia.overview.indicadores_clave.${index}.estado`, v)} />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("tecnologia.overview.indicadores_clave", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar indicador
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("tecnologia.overview.indicadores_clave", {
                  indicador: "",
                  dimension: "",
                  valor: "",
                  estado: "cumple",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar indicador
            </button>
          </div>
        </Section>

        <Section title="Overview · Eficiencia de recursos">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Uso de plataformas (%)" type="number" value={getByPath(formData, "tecnologia.overview.eficiencia_recursos.uso_plataformas_pct")} onChange={(v) => updateField("tecnologia.overview.eficiencia_recursos.uso_plataformas_pct", v)} />
            <Field label="Cobertura WiFi (%)" type="number" value={getByPath(formData, "tecnologia.overview.eficiencia_recursos.cobertura_wifi_pct")} onChange={(v) => updateField("tecnologia.overview.eficiencia_recursos.cobertura_wifi_pct", v)} />
          </div>
        </Section>

        <Section title="Overview · Distribución de usuarios">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.overview.distribucion_usuarios.segments", []).map((segment, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-4">
                  <Field label="Etiqueta" value={segment.label} onChange={(v) => updateField(`tecnologia.overview.distribucion_usuarios.segments.${index}.label`, v)} />
                </div>
                <div className="md:col-span-3">
                  <Field label="Valor" type="number" value={segment.value} onChange={(v) => updateField(`tecnologia.overview.distribucion_usuarios.segments.${index}.value`, v)} />
                </div>
                <div className="md:col-span-3 space-y-2">
                    <span className="text-sm font-semibold text-slate-700">Color</span>
                    <input
                        type="color"
                        value={segment.color || "#2563eb"}
                        onChange={(e) =>
                        updateField(
                            `tecnologia.overview.distribucion_usuarios.segments.${index}.color`,
                            e.target.value
                        )
                        }
                        className="w-full h-12 rounded-xl border border-slate-300 cursor-pointer"
                    />
                    </div>
                <div className="md:col-span-2">
                  <button type="button" onClick={() => removeItem("tecnologia.overview.distribucion_usuarios.segments", index)} className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">
                    Eliminar
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("tecnologia.overview.distribucion_usuarios.segments", {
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

        <Section title="Estudiantes · Graduación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Tasa de graduación (%)" type="number" value={getByPath(formData, "tecnologia.estudiantes.graduacion.kpis.tasa_graduacion_pct")} onChange={(v) => updateField("tecnologia.estudiantes.graduacion.kpis.tasa_graduacion_pct", v)} />
            <Field label="Total graduados año" type="number" value={getByPath(formData, "tecnologia.estudiantes.graduacion.kpis.total_graduados_anio")} onChange={(v) => updateField("tecnologia.estudiantes.graduacion.kpis.total_graduados_anio", v)} />
            <Field label="Tiempo promedio (años)" type="number" value={getByPath(formData, "tecnologia.estudiantes.graduacion.kpis.tiempo_promedio_anios")} onChange={(v) => updateField("tecnologia.estudiantes.graduacion.kpis.tiempo_promedio_anios", v)} />
            <Field label="Programas" type="number" value={getByPath(formData, "tecnologia.estudiantes.graduacion.kpis.programas_count")} onChange={(v) => updateField("tecnologia.estudiantes.graduacion.kpis.programas_count", v)} />
          </div>
        </Section>

        <Section title="Estudiantes · Graduados por facultad">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.estudiantes.graduacion.graduados_por_facultad", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field label="Facultad" value={item.label} onChange={(v) => updateField(`tecnologia.estudiantes.graduacion.graduados_por_facultad.${index}.label`, v)} />
                </div>
                <div className="md:col-span-3">
                  <Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`tecnologia.estudiantes.graduacion.graduados_por_facultad.${index}.value`, v)} />
                </div>
                <div className="md:col-span-1">
                  <button type="button" onClick={() => removeItem("tecnologia.estudiantes.graduacion.graduados_por_facultad", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addItem("tecnologia.estudiantes.graduacion.graduados_por_facultad", { label: "", value: 0 })}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar facultad
            </button>
          </div>
        </Section>

        <Section title="Estudiantes · Cohorte histórica">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.estudiantes.graduacion.cohorte_historica", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field label="Año" value={item.label} onChange={(v) => updateField(`tecnologia.estudiantes.graduacion.cohorte_historica.${index}.label`, v)} />
                </div>
                <div className="md:col-span-3">
                  <Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`tecnologia.estudiantes.graduacion.cohorte_historica.${index}.value`, v)} />
                </div>
                <div className="md:col-span-1">
                  <button type="button" onClick={() => removeItem("tecnologia.estudiantes.graduacion.cohorte_historica", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addItem("tecnologia.estudiantes.graduacion.cohorte_historica", { label: "", value: 0 })}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar año
            </button>
          </div>
        </Section>

        <Section title="Estudiantes · Admisión y matrícula">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            <Field label="Matrícula total activa" type="number" value={getByPath(formData, "tecnologia.estudiantes.admision_matricula.matricula_total_activa")} onChange={(v) => updateField("tecnologia.estudiantes.admision_matricula.matricula_total_activa", v)} />
            <Field label="Variación interanual (%)" type="number" value={getByPath(formData, "tecnologia.estudiantes.admision_matricula.variacion_interanual_pct")} onChange={(v) => updateField("tecnologia.estudiantes.admision_matricula.variacion_interanual_pct", v)} />
            <Field label="Tasa de admisión (%)" type="number" value={getByPath(formData, "tecnologia.estudiantes.admision_matricula.tasa_admision_pct")} onChange={(v) => updateField("tecnologia.estudiantes.admision_matricula.tasa_admision_pct", v)} />
            <Field label="Admitidos" type="number" value={getByPath(formData, "tecnologia.estudiantes.admision_matricula.admitidos")} onChange={(v) => updateField("tecnologia.estudiantes.admision_matricula.admitidos", v)} />
            <Field label="Postulantes" type="number" value={getByPath(formData, "tecnologia.estudiantes.admision_matricula.postulantes")} onChange={(v) => updateField("tecnologia.estudiantes.admision_matricula.postulantes", v)} />
          </div>
        </Section>

        

        <Section title="Estudiantes · Matrícula por facultad">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.estudiantes.admision_matricula.matricula_por_facultad", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Facultad" value={item.label} onChange={(v) => updateField(`tecnologia.estudiantes.admision_matricula.matricula_por_facultad.${index}.label`, v)} />
                  <Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`tecnologia.estudiantes.admision_matricula.matricula_por_facultad.${index}.value`, v)} />
                  <Field label="Display" value={item.display} onChange={(v) => updateField(`tecnologia.estudiantes.admision_matricula.matricula_por_facultad.${index}.display`, v)} />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("tecnologia.estudiantes.admision_matricula.matricula_por_facultad", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addItem("tecnologia.estudiantes.admision_matricula.matricula_por_facultad", { label: "", value: 0, display: "" })}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar facultad
            </button>
          </div>
        </Section>

        <Section title="Estudiantes · Movilidad internacional · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Estudiantes en movilidad" type="number" value={getByPath(formData, "tecnologia.estudiantes.movilidad_internacional.kpis.estudiantes_movilidad")} onChange={(v) => updateField("tecnologia.estudiantes.movilidad_internacional.kpis.estudiantes_movilidad", v)} />
            <Field label="Países destino" type="number" value={getByPath(formData, "tecnologia.estudiantes.movilidad_internacional.kpis.paises_destino")} onChange={(v) => updateField("tecnologia.estudiantes.movilidad_internacional.kpis.paises_destino", v)} />
            <Field label="Programas activos" type="number" value={getByPath(formData, "tecnologia.estudiantes.movilidad_internacional.kpis.programas_activos")} onChange={(v) => updateField("tecnologia.estudiantes.movilidad_internacional.kpis.programas_activos", v)} />
            <Field label="Tasa participación (%)" type="number" value={getByPath(formData, "tecnologia.estudiantes.movilidad_internacional.kpis.tasa_participacion_pct")} onChange={(v) => updateField("tecnologia.estudiantes.movilidad_internacional.kpis.tasa_participacion_pct", v)} />
          </div>
        </Section>

        <Section title="Estudiantes · Movilidad por programa">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.estudiantes.movilidad_internacional.movilidad_por_programa", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Tipo de programa" value={item.tipo_programa} onChange={(v) => updateField(`tecnologia.estudiantes.movilidad_internacional.movilidad_por_programa.${index}.tipo_programa`, v)} />
                  <Field label="Cantidad" type="number" value={item.cantidad} onChange={(v) => updateField(`tecnologia.estudiantes.movilidad_internacional.movilidad_por_programa.${index}.cantidad`, v)} />
                  <Field label="Principal destino" value={item.principal_destino} onChange={(v) => updateField(`tecnologia.estudiantes.movilidad_internacional.movilidad_por_programa.${index}.principal_destino`, v)} />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("tecnologia.estudiantes.movilidad_internacional.movilidad_por_programa", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar programa
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("tecnologia.estudiantes.movilidad_internacional.movilidad_por_programa", {
                  tipo_programa: "",
                  cantidad: 0,
                  principal_destino: "",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar programa
            </button>
          </div>
        </Section>

        <Section title="Infraestructura · Recursos tecnológicos">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Ratio equipo-estudiante" value={getByPath(formData, "tecnologia.infraestructura.recursos_tecnologicos.kpis.ratio_equipo_estudiante")} onChange={(v) => updateField("tecnologia.infraestructura.recursos_tecnologicos.kpis.ratio_equipo_estudiante", v)} />
            <Field label="Ratio equipo-docente" value={getByPath(formData, "tecnologia.infraestructura.recursos_tecnologicos.kpis.ratio_equipo_docente")} onChange={(v) => updateField("tecnologia.infraestructura.recursos_tecnologicos.kpis.ratio_equipo_docente", v)} />
            <Field label="Ratio equipo-investigador" value={getByPath(formData, "tecnologia.infraestructura.recursos_tecnologicos.kpis.ratio_equipo_investigador")} onChange={(v) => updateField("tecnologia.infraestructura.recursos_tecnologicos.kpis.ratio_equipo_investigador", v)} />
            <Field label="Total equipos de cómputo" type="number" value={getByPath(formData, "tecnologia.infraestructura.recursos_tecnologicos.kpis.total_equipos_computo")} onChange={(v) => updateField("tecnologia.infraestructura.recursos_tecnologicos.kpis.total_equipos_computo", v)} />
          </div>
        </Section>

        <Section title="Infraestructura · Plataformas digitales">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Plataformas activas" type="number" value={getByPath(formData, "tecnologia.infraestructura.plataformas_digitales.kpis.plataformas_activas")} onChange={(v) => updateField("tecnologia.infraestructura.plataformas_digitales.kpis.plataformas_activas", v)} />
            <Field label="Cursos virtualizados (%)" type="number" value={getByPath(formData, "tecnologia.infraestructura.plataformas_digitales.kpis.cursos_virtualizados_pct")} onChange={(v) => updateField("tecnologia.infraestructura.plataformas_digitales.kpis.cursos_virtualizados_pct", v)} />
            <Field label="Disponibilidad sistema (%)" type="number" value={getByPath(formData, "tecnologia.infraestructura.plataformas_digitales.kpis.disponibilidad_sistema_pct")} onChange={(v) => updateField("tecnologia.infraestructura.plataformas_digitales.kpis.disponibilidad_sistema_pct", v)} />
          </div>
        </Section>

        <Section title="Infraestructura · Conectividad e internet">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Field label="Ancho de banda total" value={getByPath(formData, "tecnologia.infraestructura.conectividad_internet.kpis.ancho_banda_total")} onChange={(v) => updateField("tecnologia.infraestructura.conectividad_internet.kpis.ancho_banda_total", v)} />
            <Field label="Promedio por usuario" value={getByPath(formData, "tecnologia.infraestructura.conectividad_internet.kpis.promedio_usuario")} onChange={(v) => updateField("tecnologia.infraestructura.conectividad_internet.kpis.promedio_usuario", v)} />
            <Field label="Cobertura WiFi (%)" type="number" value={getByPath(formData, "tecnologia.infraestructura.conectividad_internet.kpis.cobertura_wifi_pct")} onChange={(v) => updateField("tecnologia.infraestructura.conectividad_internet.kpis.cobertura_wifi_pct", v)} />
            <Field label="Promedio disponibilidad servicio (%)" type="number" value={getByPath(formData, "tecnologia.infraestructura.conectividad_internet.promedio_disponibilidad_servicio_pct")} onChange={(v) => updateField("tecnologia.infraestructura.conectividad_internet.promedio_disponibilidad_servicio_pct", v)} />
            <Field label="Periodo disponibilidad" value={getByPath(formData, "tecnologia.infraestructura.conectividad_internet.promedio_disponibilidad_periodo")} onChange={(v) => updateField("tecnologia.infraestructura.conectividad_internet.promedio_disponibilidad_periodo", v)} />
          </div>
        </Section>

        <Section title="Infraestructura · Distribución por unidad académica">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.infraestructura.conectividad_internet.distribucion_unidad_academica", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field label="Unidad" value={item.label} onChange={(v) => updateField(`tecnologia.infraestructura.conectividad_internet.distribucion_unidad_academica.${index}.label`, v)} />
                </div>
                <div className="md:col-span-3">
                  <Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`tecnologia.infraestructura.conectividad_internet.distribucion_unidad_academica.${index}.value`, v)} />
                </div>
                <div className="md:col-span-1">
                  <button type="button" onClick={() => removeItem("tecnologia.infraestructura.conectividad_internet.distribucion_unidad_academica", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addItem("tecnologia.infraestructura.conectividad_internet.distribucion_unidad_academica", { label: "", value: 0 })}
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar unidad
            </button>
          </div>
        </Section>

        <Section title="Acreditación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Indicadores totales" type="number" value={getByPath(formData, "tecnologia.acreditacion.kpis.indicadores_totales_count")} onChange={(v) => updateField("tecnologia.acreditacion.kpis.indicadores_totales_count", v)} />
            <Field label="Cumplimiento global (%)" type="number" value={getByPath(formData, "tecnologia.acreditacion.kpis.cumplimiento_global_pct")} onChange={(v) => updateField("tecnologia.acreditacion.kpis.cumplimiento_global_pct", v)} />
            <Field label="Alertas" type="number" value={getByPath(formData, "tecnologia.acreditacion.kpis.alertas_count")} onChange={(v) => updateField("tecnologia.acreditacion.kpis.alertas_count", v)} />
          </div>
        </Section>

        <Section title="Acreditación · Matriz">
          <div className="space-y-4">
            {getByPath(formData, "tecnologia.acreditacion.matriz.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field label="Dimensión" value={row.dimension} onChange={(v) => updateField(`tecnologia.acreditacion.matriz.rows.${index}.dimension`, v)} />
                  <Field label="Criterio" value={row.criterio} onChange={(v) => updateField(`tecnologia.acreditacion.matriz.rows.${index}.criterio`, v)} />
                  <Field label="Indicador" value={row.indicador} onChange={(v) => updateField(`tecnologia.acreditacion.matriz.rows.${index}.indicador`, v)} />
                  <SelectField label="Tipo asociación" value={row.asocType} options={["Proy", "Prod", "Conv"]} onChange={(v) => updateField(`tecnologia.acreditacion.matriz.rows.${index}.asocType`, v)} />
                  <Field label="Asociación" value={row.asociacion} onChange={(v) => updateField(`tecnologia.acreditacion.matriz.rows.${index}.asociacion`, v)} />
                  <SelectField label="Estado" value={row.estado} options={["Cumple", "En Proceso", "No Cumple"]} onChange={(v) => updateField(`tecnologia.acreditacion.matriz.rows.${index}.estado`, v)} />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("tecnologia.acreditacion.matriz.rows", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("tecnologia.acreditacion.matriz.rows", {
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