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
  calidad: {
    vision_general: {
      kpis: {
        cumplimiento_global_pct: 0,
        ejecucion_presupuestaria_pct: 0,
        docentes_cualificados_pct: 0,
        satisfaccion_empleadores_pct: 0,
        auditoria_financiera_pct: 0,
      },
      estados_objetivos_estrategicos: [],
    },
    internacionalizacion: {
      movilidad_participacion_estudiantil: {
        kpis: {
          movilizacion_estudiantes_count: 0,
          paises_activos_count: 0,
          acuerdos_activos_count: 0,
          presupuesto_asignado_usd: 0,
        },
        tipos_actividades_academicas: [],
      },
      planes_estadisticas: {
        planes_movilidad_aprobados_count: 0,
        equiparacion_estudios_casos_count: 0,
        reconocimiento_academico_efectividad_pct: 0,
      },
      socios_convenios: {
        socios_estrategicos_count: 0,
        convenios_count: 0,
        cartas_entendimiento_count: 0,
      },
      movilidad_funcionarios: [],
      conocimiento_recursos: {
        publicaciones_conjuntas_count: 0,
        redes_congresos_count: 0,
        intercambio_tecnologico_estado: "",
        uso_laboratorios_equipos_estado: "",
      },
    },
    gobierno_liderazgo: {
      kpis: {
        avance_plan_estrategico_pct: 0,
        finanzas_auditadas: "",
        finanzas_auditadas_periodo: "",
        clima_organizacional_pct: 0,
        solvencia_economica_razon: 0,
      },
      variaciones: {
        avance_plan_estrategico_delta_pct: 0,
        clima_organizacional_delta_pct: 0,
        solvencia_economica_delta: 0,
      },
      normativa_autorregulacion: {
        normativas_vigentes_count: 0,
        consultas_comunidad_count: 0,
        auditorias_externas_count: 0,
        evaluacion_desempeno: [],
      },
      satisfaccion_grupos_interes: {
        grupos: [],
        comunicacion_institucional: {
          percepcion_transparencia_rendicion_cuentas_pct: 0,
        },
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

export default function FormularioCalidad() {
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

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/calidad`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de calidad.");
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

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/calidad`, {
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

      setMessage("JSON de calidad actualizado correctamente en el backend.");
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
    a.download = "calidad.json";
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

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Formulario de Calidad</h1>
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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            <Field
              label="Cumplimiento global (%)"
              type="number"
              value={getByPath(formData, "calidad.overview.kpis.cumplimiento_global_pct")}
              onChange={(v) => updateField("calidad.overview.kpis.cumplimiento_global_pct", v)}
            />
            <Field
              label="Ejecución presupuestaria (%)"
              type="number"
              value={getByPath(formData, "calidad.overview.kpis.ejecucion_presupuestaria_pct")}
              onChange={(v) => updateField("calidad.overview.kpis.ejecucion_presupuestaria_pct", v)}
            />
            <Field
              label="Docentes cualificados (%)"
              type="number"
              value={getByPath(formData, "calidad.overview.kpis.docentes_cualificados_pct")}
              onChange={(v) => updateField("calidad.overview.kpis.docentes_cualificados_pct", v)}
            />
            <Field
              label="Satisfacción empleadores (%)"
              type="number"
              value={getByPath(formData, "calidad.overview.kpis.satisfaccion_empleadores_pct")}
              onChange={(v) => updateField("calidad.overview.kpis.satisfaccion_empleadores_pct", v)}
            />
            <Field
              label="Auditoría financiera (%)"
              type="number"
              value={getByPath(formData, "calidad.overview.kpis.auditoria_financiera_pct")}
              onChange={(v) => updateField("calidad.overview.kpis.auditoria_financiera_pct", v)}
            />
          </div>
        </Section>

        <Section title="Visión General · Estados de objetivos estratégicos">
          <div className="space-y-4">
            {getByPath(formData, "calidad.overview.estados_objetivos_estrategicos", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) => updateField(`calidad.overview.estados_objetivos_estrategicos.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    type="number"
                    value={item.value}
                    onChange={(v) => updateField(`calidad.overview.estados_objetivos_estrategicos.${index}.value`, v)}
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem("calidad.overview.estados_objetivos_estrategicos", index)}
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
                addItem("calidad.overview.estados_objetivos_estrategicos", {
                  label: "",
                  value: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar objetivo
            </button>
          </div>
        </Section>

        <Section title="Internacionalización · Movilidad y participación estudiantil">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Movilización estudiantes"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.movilizacion_estudiantes_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.movilizacion_estudiantes_count", v)}
            />
            <Field
              label="Países activos"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.paises_activos_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.paises_activos_count", v)}
            />
            <Field
              label="Acuerdos activos"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.acuerdos_activos_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.acuerdos_activos_count", v)}
            />
            <Field
              label="Presupuesto asignado (USD)"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.presupuesto_asignado_usd")}
              onChange={(v) => updateField("calidad.internacionalizacion.movilidad_participacion_estudiantil.kpis.presupuesto_asignado_usd", v)}
            />
          </div>
        </Section>

        <Section title="Internacionalización · Tipos de actividades académicas">
          <div className="space-y-4">
            {getByPath(formData, "calidad.internacionalizacion.movilidad_participacion_estudiantil.tipos_actividades_academicas", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    label="Actividad"
                    value={item.label}
                    onChange={(v) => updateField(`calidad.internacionalizacion.movilidad_participacion_estudiantil.tipos_actividades_academicas.${index}.label`, v)}
                  />
                  <SelectField
                    label="Estado"
                    value={item.active ? "Activa" : "Inactiva"}
                    options={["Activa", "Inactiva"]}
                    onChange={(v) => updateField(`calidad.internacionalizacion.movilidad_participacion_estudiantil.tipos_actividades_academicas.${index}.active`, v === "Activa")}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("calidad.internacionalizacion.movilidad_participacion_estudiantil.tipos_actividades_academicas", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar actividad
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("calidad.internacionalizacion.movilidad_participacion_estudiantil.tipos_actividades_academicas", {
                  label: "",
                  active: false,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar actividad
            </button>
          </div>
        </Section>

        <Section title="Internacionalización · Planes y estadísticas">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Planes de movilidad aprobados"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.planes_estadisticas.planes_movilidad_aprobados_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.planes_estadisticas.planes_movilidad_aprobados_count", v)}
            />
            <Field
              label="Equiparación de estudios (casos)"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.planes_estadisticas.equiparacion_estudios_casos_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.planes_estadisticas.equiparacion_estudios_casos_count", v)}
            />
            <Field
              label="Reconocimiento académico efectividad (%)"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.planes_estadisticas.reconocimiento_academico_efectividad_pct")}
              onChange={(v) => updateField("calidad.internacionalizacion.planes_estadisticas.reconocimiento_academico_efectividad_pct", v)}
            />
          </div>
        </Section>

        <Section title="Internacionalización · Socios y convenios">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Socios estratégicos"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.socios_convenios.socios_estrategicos_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.socios_convenios.socios_estrategicos_count", v)}
            />
            <Field
              label="Convenios"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.socios_convenios.convenios_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.socios_convenios.convenios_count", v)}
            />
            <Field
              label="Cartas de entendimiento"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.socios_convenios.cartas_entendimiento_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.socios_convenios.cartas_entendimiento_count", v)}
            />
          </div>
        </Section>

        <Section title="Internacionalización · Movilidad de funcionarios">
          <div className="space-y-4">
            {getByPath(formData, "calidad.internacionalizacion.movilidad_funcionarios", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field
                    label="Grupo"
                    value={item.label}
                    onChange={(v) => updateField(`calidad.internacionalizacion.movilidad_funcionarios.${index}.label`, v)}
                  />
                  <Field
                    label="Porcentaje"
                    type="number"
                    value={item.pct}
                    onChange={(v) => updateField(`calidad.internacionalizacion.movilidad_funcionarios.${index}.pct`, v)}
                  />
                  <Field
                    label="Etiqueta de meta"
                    value={item.meta_label}
                    onChange={(v) => updateField(`calidad.internacionalizacion.movilidad_funcionarios.${index}.meta_label`, v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("calidad.internacionalizacion.movilidad_funcionarios", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("calidad.internacionalizacion.movilidad_funcionarios", {
                  label: "",
                  pct: 0,
                  meta_label: "",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar fila
            </button>
          </div>
        </Section>

        <Section title="Internacionalización · Conocimiento y recursos">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Publicaciones conjuntas"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.conocimiento_recursos.publicaciones_conjuntas_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.conocimiento_recursos.publicaciones_conjuntas_count", v)}
            />
            <Field
              label="Redes y congresos"
              type="number"
              value={getByPath(formData, "calidad.internacionalizacion.conocimiento_recursos.redes_congresos_count")}
              onChange={(v) => updateField("calidad.internacionalizacion.conocimiento_recursos.redes_congresos_count", v)}
            />
            <Field
              label="Intercambio tecnológico"
              value={getByPath(formData, "calidad.internacionalizacion.conocimiento_recursos.intercambio_tecnologico_estado")}
              onChange={(v) => updateField("calidad.internacionalizacion.conocimiento_recursos.intercambio_tecnologico_estado", v)}
            />
            <Field
              label="Uso de laboratorios/equipos"
              value={getByPath(formData, "calidad.internacionalizacion.conocimiento_recursos.uso_laboratorios_equipos_estado")}
              onChange={(v) => updateField("calidad.internacionalizacion.conocimiento_recursos.uso_laboratorios_equipos_estado", v)}
            />
          </div>
        </Section>

        <Section title="Gobierno-Liderazgo · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            <Field
              label="Avance plan estratégico (%)"
              type="number"
              value={getByPath(formData, "calidad.gobierno_liderazgo.kpis.avance_plan_estrategico_pct")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.kpis.avance_plan_estrategico_pct", v)}
            />
            <Field
              label="Finanzas auditadas"
              value={getByPath(formData, "calidad.gobierno_liderazgo.kpis.finanzas_auditadas")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.kpis.finanzas_auditadas", v)}
            />
            <Field
              label="Periodo auditado"
              value={getByPath(formData, "calidad.gobierno_liderazgo.kpis.finanzas_auditadas_periodo")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.kpis.finanzas_auditadas_periodo", v)}
            />
            <Field
              label="Clima organizacional (%)"
              type="number"
              value={getByPath(formData, "calidad.gobierno_liderazgo.kpis.clima_organizacional_pct")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.kpis.clima_organizacional_pct", v)}
            />
            <Field
              label="Solvencia económica (razón)"
              type="number"
              step="0.01"
              value={getByPath(formData, "calidad.gobierno_liderazgo.kpis.solvencia_economica_razon")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.kpis.solvencia_economica_razon", v)}
            />
          </div>
        </Section>

        <Section title="Gobierno-Liderazgo · Normativa y autorregulación">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Normativas vigentes"
              type="number"
              value={getByPath(formData, "calidad.gobierno_liderazgo.normativa_autorregulacion.normativas_vigentes_count")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.normativa_autorregulacion.normativas_vigentes_count", v)}
            />
            <Field
              label="Consultas comunidad"
              type="number"
              value={getByPath(formData, "calidad.gobierno_liderazgo.normativa_autorregulacion.consultas_comunidad_count")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.normativa_autorregulacion.consultas_comunidad_count", v)}
            />
            <Field
              label="Auditorías externas"
              type="number"
              value={getByPath(formData, "calidad.gobierno_liderazgo.normativa_autorregulacion.auditorias_externas_count")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.normativa_autorregulacion.auditorias_externas_count", v)}
            />
          </div>
        </Section>

        <Section title="Gobierno-Liderazgo · Evaluación de desempeño">
          <div className="space-y-4">
            {getByPath(formData, "calidad.gobierno_liderazgo.normativa_autorregulacion.evaluacion_desempeno", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) => updateField(`calidad.gobierno_liderazgo.normativa_autorregulacion.evaluacion_desempeno.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Porcentaje"
                    type="number"
                    value={item.pct}
                    onChange={(v) => updateField(`calidad.gobierno_liderazgo.normativa_autorregulacion.evaluacion_desempeno.${index}.pct`, v)}
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem("calidad.gobierno_liderazgo.normativa_autorregulacion.evaluacion_desempeno", index)}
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
                addItem("calidad.gobierno_liderazgo.normativa_autorregulacion.evaluacion_desempeno", {
                  label: "",
                  pct: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar evaluación
            </button>
          </div>
        </Section>

        <Section title="Gobierno-Liderazgo · Satisfacción de grupos de interés">
          <div className="space-y-4">
            {getByPath(formData, "calidad.gobierno_liderazgo.satisfaccion_grupos_interes.grupos", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field
                    label="Grupo"
                    value={item.label}
                    onChange={(v) => updateField(`calidad.gobierno_liderazgo.satisfaccion_grupos_interes.grupos.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Porcentaje"
                    type="number"
                    value={item.pct}
                    onChange={(v) => updateField(`calidad.gobierno_liderazgo.satisfaccion_grupos_interes.grupos.${index}.pct`, v)}
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem("calidad.gobierno_liderazgo.satisfaccion_grupos_interes.grupos", index)}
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
                addItem("calidad.gobierno_liderazgo.satisfaccion_grupos_interes.grupos", {
                  label: "",
                  pct: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar grupo
            </button>
          </div>
        </Section>

        <Section title="Gobierno-Liderazgo · Comunicación institucional">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Percepción transparencia y rendición de cuentas (%)"
              type="number"
              value={getByPath(formData, "calidad.gobierno_liderazgo.satisfaccion_grupos_interes.comunicacion_institucional.percepcion_transparencia_rendicion_cuentas_pct")}
              onChange={(v) => updateField("calidad.gobierno_liderazgo.satisfaccion_grupos_interes.comunicacion_institucional.percepcion_transparencia_rendicion_cuentas_pct", v)}
            />
          </div>
        </Section>

        <Section title="Acreditación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="Indicadores totales"
              type="number"
              value={getByPath(formData, "calidad.acreditacion.kpis.indicadores_totales_count")}
              onChange={(v) => updateField("calidad.acreditacion.kpis.indicadores_totales_count", v)}
            />
            <Field
              label="Cumplimiento global (%)"
              type="number"
              value={getByPath(formData, "calidad.acreditacion.kpis.cumplimiento_global_pct")}
              onChange={(v) => updateField("calidad.acreditacion.kpis.cumplimiento_global_pct", v)}
            />
            <Field
              label="Alertas"
              type="number"
              value={getByPath(formData, "calidad.acreditacion.kpis.alertas_count")}
              onChange={(v) => updateField("calidad.acreditacion.kpis.alertas_count", v)}
            />
          </div>
        </Section>

        <Section title="Acreditación · Matriz">
          <div className="space-y-4">
            {getByPath(formData, "calidad.acreditacion.matriz.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field
                    label="Dimensión"
                    value={row.dimension}
                    onChange={(v) => updateField(`calidad.acreditacion.matriz.rows.${index}.dimension`, v)}
                  />
                  <Field
                    label="Criterio"
                    value={row.criterio}
                    onChange={(v) => updateField(`calidad.acreditacion.matriz.rows.${index}.criterio`, v)}
                  />
                  <Field
                    label="Indicador"
                    value={row.indicador}
                    onChange={(v) => updateField(`calidad.acreditacion.matriz.rows.${index}.indicador`, v)}
                  />
                  <SelectField
                    label="Tipo asociación"
                    value={row.asocType}
                    options={["Proy", "Prod", "Conv"]}
                    onChange={(v) => updateField(`calidad.acreditacion.matriz.rows.${index}.asocType`, v)}
                  />
                  <Field
                    label="Asociación"
                    value={row.asociacion}
                    onChange={(v) => updateField(`calidad.acreditacion.matriz.rows.${index}.asociacion`, v)}
                  />
                  <SelectField
                    label="Estado"
                    value={row.estado}
                    options={["Cumple", "En Proceso", "No Cumple"]}
                    onChange={(v) => updateField(`calidad.acreditacion.matriz.rows.${index}.estado`, v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("calidad.acreditacion.matriz.rows", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("calidad.acreditacion.matriz.rows", {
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
