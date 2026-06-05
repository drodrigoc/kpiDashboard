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
  proyeccion_social: {
    overview: {
      kpis: {
        estudiantes_participantes: 0,
        satisfaccion_beneficiarios_pct: 0,
        ejecucion_presupuesto_pct: 0,
        convenios_activos: 0,
      },
      cumplimiento_estrategico: [],
    },

    gestion_estudiantil: {
      kpis: {
        estudiantes_proyeccion: 0,
        beneficiarios_externos: 0,
        testimonios_beneficiarios: 0,
        testimonios_estudiantes: 0,
        convenios_vinculacion: 0,
        actividades_comunitarias: 0,
      },
    },

    transparencia: {
      kpis: {
        programas_proyeccion: 0,
        actividades_programas: 0,
        actividades_por_programa: 0,
        beneficiarios_programas: 0,
        beneficiarios_por_programa: 0,
        convenios_sociales: 0,
        docentes_participantes: 0,
        investigadores_participantes: 0,
        satisfaccion_beneficiarios_pct: 0,
        actividades_divulgacion: 0,
        indicador_impacto: 0,
        recursos_comunicacion: 0,
        satisfaccion_usuarios_pct: 0,
        participaciones_foros: 0,
        instituciones_relacionadas: 0,
        publicaciones_opinion: 0,
      },
    },

    pertinencia: {
      kpis: {
        proyectos_responsabilidad_social: 0,
        proyectos_participacion_universitaria: 0,
        certificados_comunidad_academica: 0,
        convenios_organizaciones_comunitarias: 0,
      },
    },

    convenios: {
      kpis: {
        convenios_organizaciones_externas: 0,
        actividades_comunales: 0,
        convenios_nacionales_internacionales: 0,
        instituciones_relacion_trabajo: 0,
      },
    },

    presupuesto: {
      distribucion_recursos: [],
      resumen_financiero: {
        inversion_total: 0,
        pendiente: 0,
      },
    },

    acreditacion: {
      kpis: {
        indicadores_totales: 0,
        cumplimiento_global_pct: 0,
        alertas: 0,
      },
      matriz: {
        rows: [],
      },
    },
  },
};

export default function FormularioProyeccionSocial() {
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

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/proyeccion`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de proyección social.");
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

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/proyeccion`, {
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
              Formulario de Proyección Social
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
              label="Estudiantes participantes"
              type="number"
              value={getByPath(formData, "proyeccion_social.overview.kpis.estudiantes_participantes")}
              onChange={(v) => updateField("proyeccion_social.overview.kpis.estudiantes_participantes", v)}
            />
            <Field
              label="Satisfacción beneficiarios (%)"
              type="number"
              value={getByPath(formData, "proyeccion_social.overview.kpis.satisfaccion_beneficiarios_pct")}
              onChange={(v) => updateField("proyeccion_social.overview.kpis.satisfaccion_beneficiarios_pct", v)}
            />
            <Field
              label="Ejecución presupuesto (%)"
              type="number"
              value={getByPath(formData, "proyeccion_social.overview.kpis.ejecucion_presupuesto_pct")}
              onChange={(v) => updateField("proyeccion_social.overview.kpis.ejecucion_presupuesto_pct", v)}
            />
            <Field
              label="Convenios activos"
              type="number"
              value={getByPath(formData, "proyeccion_social.overview.kpis.convenios_activos")}
              onChange={(v) => updateField("proyeccion_social.overview.kpis.convenios_activos", v)}
            />
          </div>
        </Section>

        <Section title="Overview · Cumplimiento estratégico">
          <div className="space-y-4">
            {getByPath(formData, "proyeccion_social.overview.cumplimiento_estrategico", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-4">
                  <Field
                    label="Indicador"
                    value={item.indicador}
                    onChange={(v) => updateField(`proyeccion_social.overview.cumplimiento_estrategico.${index}.indicador`, v)}
                  />
                  <Field
                    label="Asociación"
                    value={item.asociacion}
                    onChange={(v) => updateField(`proyeccion_social.overview.cumplimiento_estrategico.${index}.asociacion`, v)}
                  />
                  <SelectField
                    label="Estado"
                    value={item.estado}
                    options={["CUMPLE", "EN PROCESO", "NO CUMPLE"]}
                    onChange={(v) => updateField(`proyeccion_social.overview.cumplimiento_estrategico.${index}.estado`, v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("proyeccion_social.overview.cumplimiento_estrategico", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar indicador
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("proyeccion_social.overview.cumplimiento_estrategico", {
                  indicador: "",
                  asociacion: "",
                  estado: "CUMPLE",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar indicador
            </button>
          </div>
        </Section>

        <Section title="Gestión estudiantil · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Field
              label="Estudiantes en proyección"
              type="number"
              value={getByPath(formData, "proyeccion_social.gestion_estudiantil.kpis.estudiantes_proyeccion")}
              onChange={(v) => updateField("proyeccion_social.gestion_estudiantil.kpis.estudiantes_proyeccion", v)}
            />
            <Field
              label="Beneficiarios externos"
              type="number"
              value={getByPath(formData, "proyeccion_social.gestion_estudiantil.kpis.beneficiarios_externos")}
              onChange={(v) => updateField("proyeccion_social.gestion_estudiantil.kpis.beneficiarios_externos", v)}
            />
            <Field
              label="Testimonios beneficiarios"
              type="number"
              value={getByPath(formData, "proyeccion_social.gestion_estudiantil.kpis.testimonios_beneficiarios")}
              onChange={(v) => updateField("proyeccion_social.gestion_estudiantil.kpis.testimonios_beneficiarios", v)}
            />
            <Field
              label="Testimonios estudiantes"
              type="number"
              value={getByPath(formData, "proyeccion_social.gestion_estudiantil.kpis.testimonios_estudiantes")}
              onChange={(v) => updateField("proyeccion_social.gestion_estudiantil.kpis.testimonios_estudiantes", v)}
            />
            <Field
              label="Convenios vinculación"
              type="number"
              value={getByPath(formData, "proyeccion_social.gestion_estudiantil.kpis.convenios_vinculacion")}
              onChange={(v) => updateField("proyeccion_social.gestion_estudiantil.kpis.convenios_vinculacion", v)}
            />
            <Field
              label="Actividades comunitarias"
              type="number"
              value={getByPath(formData, "proyeccion_social.gestion_estudiantil.kpis.actividades_comunitarias")}
              onChange={(v) => updateField("proyeccion_social.gestion_estudiantil.kpis.actividades_comunitarias", v)}
            />
          </div>
        </Section>

        <Section title="Transparencia · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Programas de proyección" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.programas_proyeccion")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.programas_proyeccion", v)} />
            <Field label="Actividades programas" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.actividades_programas")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.actividades_programas", v)} />
            <Field label="Actividades por programa" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.actividades_por_programa")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.actividades_por_programa", v)} />
            <Field label="Beneficiarios programas" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.beneficiarios_programas")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.beneficiarios_programas", v)} />
            <Field label="Beneficiarios por programa" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.beneficiarios_por_programa")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.beneficiarios_por_programa", v)} />
            <Field label="Convenios sociales" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.convenios_sociales")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.convenios_sociales", v)} />
            <Field label="Docentes participantes" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.docentes_participantes")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.docentes_participantes", v)} />
            <Field label="Investigadores participantes" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.investigadores_participantes")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.investigadores_participantes", v)} />
            <Field label="Satisfacción beneficiarios (%)" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.satisfaccion_beneficiarios_pct")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.satisfaccion_beneficiarios_pct", v)} />
            <Field label="Actividades divulgación" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.actividades_divulgacion")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.actividades_divulgacion", v)} />
            <Field label="Indicador impacto" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.indicador_impacto")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.indicador_impacto", v)} />
            <Field label="Recursos comunicación" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.recursos_comunicacion")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.recursos_comunicacion", v)} />
            <Field label="Satisfacción usuarios (%)" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.satisfaccion_usuarios_pct")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.satisfaccion_usuarios_pct", v)} />
            <Field label="Participaciones foros" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.participaciones_foros")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.participaciones_foros", v)} />
            <Field label="Instituciones relacionadas" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.instituciones_relacionadas")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.instituciones_relacionadas", v)} />
            <Field label="Publicaciones de opinión" type="number" value={getByPath(formData, "proyeccion_social.transparencia.kpis.publicaciones_opinion")} onChange={(v) => updateField("proyeccion_social.transparencia.kpis.publicaciones_opinion", v)} />
          </div>
        </Section>

        <Section title="Pertinencia · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
            <Field
              label="Proyectos responsabilidad social"
              type="number"
              value={getByPath(formData, "proyeccion_social.pertinencia.kpis.proyectos_responsabilidad_social")}
              onChange={(v) => updateField("proyeccion_social.pertinencia.kpis.proyectos_responsabilidad_social", v)}
            />
            <Field
              label="Proyectos participación universitaria"
              type="number"
              value={getByPath(formData, "proyeccion_social.pertinencia.kpis.proyectos_participacion_universitaria")}
              onChange={(v) => updateField("proyeccion_social.pertinencia.kpis.proyectos_participacion_universitaria", v)}
            />
            <Field
              label="Certificados comunidad académica"
              type="number"
              value={getByPath(formData, "proyeccion_social.pertinencia.kpis.certificados_comunidad_academica")}
              onChange={(v) => updateField("proyeccion_social.pertinencia.kpis.certificados_comunidad_academica", v)}
            />
            <Field
              label="Convenios organizaciones comunitarias"
              type="number"
              value={getByPath(formData, "proyeccion_social.pertinencia.kpis.convenios_organizaciones_comunitarias")}
              onChange={(v) => updateField("proyeccion_social.pertinencia.kpis.convenios_organizaciones_comunitarias", v)}
            />
          </div>
        </Section>

        <Section title="Convenios · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
            <Field
              label="Convenios organizaciones externas"
              type="number"
              value={getByPath(formData, "proyeccion_social.convenios.kpis.convenios_organizaciones_externas")}
              onChange={(v) => updateField("proyeccion_social.convenios.kpis.convenios_organizaciones_externas", v)}
            />
            <Field
              label="Actividades comunales"
              type="number"
              value={getByPath(formData, "proyeccion_social.convenios.kpis.actividades_comunales")}
              onChange={(v) => updateField("proyeccion_social.convenios.kpis.actividades_comunales", v)}
            />
            <Field
              label="Convenios nacionales / internacionales"
              type="number"
              value={getByPath(formData, "proyeccion_social.convenios.kpis.convenios_nacionales_internacionales")}
              onChange={(v) => updateField("proyeccion_social.convenios.kpis.convenios_nacionales_internacionales", v)}
            />
            <Field
              label="Instituciones con relación de trabajo"
              type="number"
              value={getByPath(formData, "proyeccion_social.convenios.kpis.instituciones_relacion_trabajo")}
              onChange={(v) => updateField("proyeccion_social.convenios.kpis.instituciones_relacion_trabajo", v)}
            />
          </div>
        </Section>

        <Section title="Presupuesto · Distribución de recursos">
          <div className="space-y-4">
            {getByPath(formData, "proyeccion_social.presupuesto.distribucion_recursos", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Field
                    label="Criterio"
                    value={item.criterio}
                    onChange={(v) => updateField(`proyeccion_social.presupuesto.distribucion_recursos.${index}.criterio`, v)}
                  />
                  <Field
                    label="Monto"
                    type="number"
                    value={item.monto}
                    onChange={(v) => updateField(`proyeccion_social.presupuesto.distribucion_recursos.${index}.monto`, v)}
                  />
                  <Field
                    label="Porcentaje"
                    type="number"
                    value={item.porcentaje}
                    onChange={(v) => updateField(`proyeccion_social.presupuesto.distribucion_recursos.${index}.porcentaje`, v)}
                  />
                  <SelectField
                    label="Color"
                    value={item.color}
                    options={["blue", "purple", "green", "amber", "red", "slate"]}
                    onChange={(v) => updateField(`proyeccion_social.presupuesto.distribucion_recursos.${index}.color`, v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("proyeccion_social.presupuesto.distribucion_recursos", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar criterio
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("proyeccion_social.presupuesto.distribucion_recursos", {
                  criterio: "",
                  monto: 0,
                  porcentaje: 0,
                  color: "blue",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar criterio
            </button>
          </div>
        </Section>

        <Section title="Presupuesto · Resumen financiero">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Inversión total"
              type="number"
              value={getByPath(formData, "proyeccion_social.presupuesto.resumen_financiero.inversion_total")}
              onChange={(v) => updateField("proyeccion_social.presupuesto.resumen_financiero.inversion_total", v)}
            />
            <Field
              label="Pendiente"
              type="number"
              value={getByPath(formData, "proyeccion_social.presupuesto.resumen_financiero.pendiente")}
              onChange={(v) => updateField("proyeccion_social.presupuesto.resumen_financiero.pendiente", v)}
            />
          </div>
        </Section>

        <Section title="Acreditación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Indicadores totales"
              type="number"
              value={getByPath(formData, "proyeccion_social.acreditacion.kpis.indicadores_totales")}
              onChange={(v) => updateField("proyeccion_social.acreditacion.kpis.indicadores_totales", v)}
            />
            <Field
              label="Cumplimiento global (%)"
              type="number"
              value={getByPath(formData, "proyeccion_social.acreditacion.kpis.cumplimiento_global_pct")}
              onChange={(v) => updateField("proyeccion_social.acreditacion.kpis.cumplimiento_global_pct", v)}
            />
            <Field
              label="Alertas"
              type="number"
              value={getByPath(formData, "proyeccion_social.acreditacion.kpis.alertas")}
              onChange={(v) => updateField("proyeccion_social.acreditacion.kpis.alertas", v)}
            />
          </div>
        </Section>

        <Section title="Acreditación · Matriz">
          <div className="space-y-4">
            {getByPath(formData, "proyeccion_social.acreditacion.matriz.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field
                    label="Dimensión"
                    value={row.dimension}
                    onChange={(v) => updateField(`proyeccion_social.acreditacion.matriz.rows.${index}.dimension`, v)}
                  />
                  <Field
                    label="Criterio"
                    value={row.criterio}
                    onChange={(v) => updateField(`proyeccion_social.acreditacion.matriz.rows.${index}.criterio`, v)}
                  />
                  <Field
                    label="Indicador"
                    value={row.indicador}
                    onChange={(v) => updateField(`proyeccion_social.acreditacion.matriz.rows.${index}.indicador`, v)}
                  />
                  <SelectField
                    label="Tipo asociación"
                    value={row.asocType}
                    options={["Proy", "Prod", "Conv"]}
                    onChange={(v) => updateField(`proyeccion_social.acreditacion.matriz.rows.${index}.asocType`, v)}
                  />
                  <Field
                    label="Asociación"
                    value={row.asociacion}
                    onChange={(v) => updateField(`proyeccion_social.acreditacion.matriz.rows.${index}.asociacion`, v)}
                  />
                  <SelectField
                    label="Estado"
                    value={row.estado}
                    options={["Cumple", "En Proceso", "No Cumple"]}
                    onChange={(v) => updateField(`proyeccion_social.acreditacion.matriz.rows.${index}.estado`, v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("proyeccion_social.acreditacion.matriz.rows", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("proyeccion_social.acreditacion.matriz.rows", {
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