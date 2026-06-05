import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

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
  estudiantes_graduados: {
    overview: {
      kpis: {
        becados_activos_count: 0,
        antiguo_ingreso_count: 0,
        nuevo_ingreso_count: 0,
        acreditacion_pct: 0,
      },
      indicadores_clave: {
        items: [],
      },
      donut: {
        segments: [],
      },
    },
    becas: {
      kpis: {
        total_becados_count: 0,
        programas_activos_count: 0,
        becados_en_servicio_social_count: 0,
      },
      becados_por_carrera_anio: {
        items: [],
      },
      tipos_beca: {
        items: [],
      },
    },
    bienestar: {
      kpis: {
        participacion_clubes_count: 0,
        desercion_clubes_pct: 0,
        eventos_realizados_count: 0,
        participantes_eventos_count: 0,
      },
      clubes: {
        items: [],
      },
    },
    servicio_social: {
      kpis: {
        aptos_sse_count: 0,
        finalizados_count: 0,
        servicio_ambiental_count: 0,
        en_proceso_count: 0,
      },
      resumen: {
        inscritos_pct: 0,
        inscritos_count: 0,
        en_proceso_pct: 0,
        en_proceso_count: 0,
        finalizados_pct: 0,
        finalizados_count: 0,
      },
    },
    proyeccion_social: {
      kpis: {
        proyectos_activos_count: 0,
        instituciones_visitadas_count: 0,
        comunidades_atendidas_count: 0,
        beneficiarios_total_count: 0,
      },
      programas: {
        nexus: {
          instituciones_visitadas_count: 0,
          estudiantes_beneficiados_count: 0,
          presupuesto_usd: 0,
          ejecutado_usd: 0,
          ejecucion_pct: 0,
        },
        usoverde: {
          comunidades_atendidas_count: 0,
          personas_beneficiadas_count: 0,
          presupuesto_usd: 0,
          ejecutado_usd: 0,
          ejecucion_pct: 0,
        },
      },
      charts: {
        impacto_comparativo: [],
      },
    },
    deportes: {
      kpis: {
        disciplinas_activas_count: 0,
        atletas_seleccion_count: 0,
        uso_gimnasio_pct: 0,
        torneos_count: 0,
      },
      disciplinas: {
        items: [],
      },
      logros: {
        items: [],
        ciclo: "",
      },
    },
    graduados: {
      kpis: {
        graduados_count: 0,
        egresados_count: 0,
        empleabilidad_pct: 0,
        participacion_alumni_eventos_count: 0,
      },
      charts: {
        asistencia_alumni_trimestral: [],
      },
    },
    admision: {
      kpis: {
        preuniversitario_inscritos_count: 0,
        reingresos_count: 0,
        tiempo_respuesta_horas: 0,
        desercion_ingreso_pct: 0,
      },
      comparativos: {
        nuevo_ingreso_total: {
          title: "Total Nuevo Ingreso",
          values: [0, 0, 0],
          max: 100,
        },
        preuniversitario: {
          title: "Preuniversitario",
          values: [0, 0, 0],
          max: 100,
        },
        exoneraciones: {
          title: "Exoneraciones",
          values: [0, 0, 0],
          max: 100,
        },
        equivalencias: {
          title: "Equivalencias",
          values: [0, 0, 0],
          max: 100,
        },
        reingresos: {
          title: "Reingresos",
          values: [0, 0, 0],
          max: 100,
        },
      },
      tabla_carreras: {
        title: "Gestión Académica por Carrera",
        columns: ["Carrera", "Pre-U", "Exonerados", "Equivalencias", "Reingresos"],
        rows: [],
      },
      alertas: {
        items: [],
      },
      procedencia: {
        title: "Instituciones de Procedencia",
        segments: [],
        top_instituciones: {
          items: [],
        },
      },
      canales_captacion: {
        title: "Canales de Captación",
        items: [],
      },
      residencia: {
        title: "Lugar de Residencia",
        items: [],
      },
      condicion_laboral: {
        title: "Condición Laboral",
        total: "0%",
        segments: [],
        mensaje: "",
      },
    },
    datos_generales: {
      kpis: {
        nps_global: 0,
        estudiantes_riesgo_count: 0,
        mallas_irregulares_pct: 0,
        pasantias_activas_count: 0,
      },
      satisfaccion: {
        items: [],
      },
      seguimiento_desercion: {
        segments: [],
      },
      pasantias_mentorias: {
        mentores_activos_count: 0,
        empresas_aliadas: {
          items: [],
        },
      },
      inscritos_por_ciclo: {
        nuevo_ingreso: {
          values: [0, 0, 0],
          max: 100,
        },
        antiguo_ingreso: {
          values: [0, 0, 0],
          max: 100,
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

export default function FormularioEstudiantesGraduados() {
  const navigate = useNavigate();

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
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/estudiantes-graduados`);

        if (!res.ok) {
          throw new Error("No se pudo cargar el JSON de estudiantes y graduados.");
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

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/estudiantes-graduados`, {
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
    a.download = "EstudiantesGraduados.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const addItem = (path, newItem) => {
    setFormData((prev) => {
      const next = deepClone(prev);
      const arr = getByPath(next, path, []);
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
            <h1 className="text-3xl font-black text-slate-900">Formulario de Estudiantes y Graduados</h1>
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
            <Field label="Becados activos" type="number" value={getByPath(formData, "estudiantes_graduados.overview.kpis.becados_activos_count")} onChange={(v) => updateField("estudiantes_graduados.overview.kpis.becados_activos_count", v)} />
            <Field label="Antiguo ingreso" type="number" value={getByPath(formData, "estudiantes_graduados.overview.kpis.antiguo_ingreso_count")} onChange={(v) => updateField("estudiantes_graduados.overview.kpis.antiguo_ingreso_count", v)} />
            <Field label="Nuevo ingreso" type="number" value={getByPath(formData, "estudiantes_graduados.overview.kpis.nuevo_ingreso_count")} onChange={(v) => updateField("estudiantes_graduados.overview.kpis.nuevo_ingreso_count", v)} />
            <Field label="Acreditación (%)" type="number" value={getByPath(formData, "estudiantes_graduados.overview.kpis.acreditacion_pct")} onChange={(v) => updateField("estudiantes_graduados.overview.kpis.acreditacion_pct", v)} />
          </div>
        </Section>

        <Section title="Overview · Indicadores clave">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.overview.indicadores_clave.items", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Field label="Key" value={item.key} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.key`, v)} />
                  <Field label="Icono" value={item.icon} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.icon`, v)} />
                  <Field label="Título" value={item.title} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.title`, v)} />
                  <Field label="Subtítulo" value={item.subtitle} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.subtitle`, v)} />
                  <Field label="Right Top" value={item.rightTop} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.rightTop`, v)} />
                  <Field label="Right Bottom" value={item.rightBottom} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.rightBottom`, v)} />
                  <SelectField label="Tone" value={item.rightBottomTone} options={["good", "info", "warning", "danger", "neutral"]} onChange={(v) => updateField(`estudiantes_graduados.overview.indicadores_clave.items.${index}.rightBottomTone`, v)} />
                </div>
                <button type="button" onClick={() => removeItem("estudiantes_graduados.overview.indicadores_clave.items", index)} className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Eliminar indicador</button>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.overview.indicadores_clave.items", { key: "", icon: "📌", title: "", subtitle: "", rightTop: "", rightBottom: "", rightBottomTone: "info" })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar indicador</button>
          </div>
        </Section>

        <Section title="Overview · Donut">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.overview.donut.segments", []).map((segment, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-4"><Field label="Etiqueta" value={segment.label} onChange={(v) => updateField(`estudiantes_graduados.overview.donut.segments.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Valor" type="number" value={segment.value} onChange={(v) => updateField(`estudiantes_graduados.overview.donut.segments.${index}.value`, v)} /></div>
                <div className="md:col-span-3"><Field label="Color" value={segment.color} onChange={(v) => updateField(`estudiantes_graduados.overview.donut.segments.${index}.color`, v)} /></div>
                <div className="md:col-span-2"><button type="button" onClick={() => removeItem("estudiantes_graduados.overview.donut.segments", index)} className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Eliminar</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.overview.donut.segments", { label: "Nuevo segmento", value: 0, color: "#2563eb" })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar segmento</button>
          </div>
        </Section>

        <Section title="Becas · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Total becados" type="number" value={getByPath(formData, "estudiantes_graduados.becas.kpis.total_becados_count")} onChange={(v) => updateField("estudiantes_graduados.becas.kpis.total_becados_count", v)} />
            <Field label="Programas activos" type="number" value={getByPath(formData, "estudiantes_graduados.becas.kpis.programas_activos_count")} onChange={(v) => updateField("estudiantes_graduados.becas.kpis.programas_activos_count", v)} />
            <Field label="Becados en servicio social" type="number" value={getByPath(formData, "estudiantes_graduados.becas.kpis.becados_en_servicio_social_count")} onChange={(v) => updateField("estudiantes_graduados.becas.kpis.becados_en_servicio_social_count", v)} />
          </div>
        </Section>

        <Section title="Becas · Becados por carrera y año">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.becas.becados_por_carrera_anio.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-6"><Field label="Label" value={item.label} onChange={(v) => updateField(`estudiantes_graduados.becas.becados_por_carrera_anio.items.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`estudiantes_graduados.becas.becados_por_carrera_anio.items.${index}.value`, v)} /></div>
                <div className="md:col-span-2"><Field label="Máximo" type="number" value={item.max} onChange={(v) => updateField(`estudiantes_graduados.becas.becados_por_carrera_anio.items.${index}.max`, v)} /></div>
                <div className="md:col-span-1"><button type="button" onClick={() => removeItem("estudiantes_graduados.becas.becados_por_carrera_anio.items", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.becas.becados_por_carrera_anio.items", { label: "", value: 0, max: 100 })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar registro</button>
          </div>
        </Section>

        <Section title="Becas · Tipos de beca">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.becas.tipos_beca.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8"><Field label="Etiqueta" value={item.label} onChange={(v) => updateField(`estudiantes_graduados.becas.tipos_beca.items.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Cantidad" type="number" value={item.count} onChange={(v) => updateField(`estudiantes_graduados.becas.tipos_beca.items.${index}.count`, v)} /></div>
                <div className="md:col-span-1"><button type="button" onClick={() => removeItem("estudiantes_graduados.becas.tipos_beca.items", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.becas.tipos_beca.items", { label: "", count: 0 })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar tipo</button>
          </div>
        </Section>

        <Section title="Bienestar · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Participación clubes" type="number" value={getByPath(formData, "estudiantes_graduados.bienestar.kpis.participacion_clubes_count")} onChange={(v) => updateField("estudiantes_graduados.bienestar.kpis.participacion_clubes_count", v)} />
            <Field label="Deserción clubes (%)" type="number" value={getByPath(formData, "estudiantes_graduados.bienestar.kpis.desercion_clubes_pct")} onChange={(v) => updateField("estudiantes_graduados.bienestar.kpis.desercion_clubes_pct", v)} />
            <Field label="Eventos realizados" type="number" value={getByPath(formData, "estudiantes_graduados.bienestar.kpis.eventos_realizados_count")} onChange={(v) => updateField("estudiantes_graduados.bienestar.kpis.eventos_realizados_count", v)} />
            <Field label="Participantes eventos" type="number" value={getByPath(formData, "estudiantes_graduados.bienestar.kpis.participantes_eventos_count")} onChange={(v) => updateField("estudiantes_graduados.bienestar.kpis.participantes_eventos_count", v)} />
          </div>
        </Section>

        <Section title="Bienestar · Clubes">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.bienestar.clubes.items", []).map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Field label="Club" value={item.club} onChange={(v) => updateField(`estudiantes_graduados.bienestar.clubes.items.${index}.club`, v)} />
                  <Field label="Inscritos" type="number" value={item.inscritos} onChange={(v) => updateField(`estudiantes_graduados.bienestar.clubes.items.${index}.inscritos`, v)} />
                  <Field label="Deserción (%)" type="number" value={item.desercion_pct} onChange={(v) => updateField(`estudiantes_graduados.bienestar.clubes.items.${index}.desercion_pct`, v)} />
                  <SelectField label="Estado" value={item.status} options={["Activo", "Inactivo"]} onChange={(v) => updateField(`estudiantes_graduados.bienestar.clubes.items.${index}.status`, v)} />
                </div>
                <button type="button" onClick={() => removeItem("estudiantes_graduados.bienestar.clubes.items", index)} className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Eliminar club</button>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.bienestar.clubes.items", { club: "", inscritos: 0, desercion_pct: 0, status: "Activo" })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar club</button>
          </div>
        </Section>

        <Section title="Servicio social · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Aptos SSE" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.kpis.aptos_sse_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.kpis.aptos_sse_count", v)} />
            <Field label="Finalizados" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.kpis.finalizados_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.kpis.finalizados_count", v)} />
            <Field label="Servicio ambiental" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.kpis.servicio_ambiental_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.kpis.servicio_ambiental_count", v)} />
            <Field label="En proceso" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.kpis.en_proceso_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.kpis.en_proceso_count", v)} />
          </div>
        </Section>

        <Section title="Servicio social · Resumen">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Field label="Inscritos (%)" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.resumen.inscritos_pct")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.resumen.inscritos_pct", v)} />
            <Field label="Inscritos (cantidad)" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.resumen.inscritos_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.resumen.inscritos_count", v)} />
            <Field label="En proceso (%)" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.resumen.en_proceso_pct")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.resumen.en_proceso_pct", v)} />
            <Field label="En proceso (cantidad)" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.resumen.en_proceso_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.resumen.en_proceso_count", v)} />
            <Field label="Finalizados (%)" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.resumen.finalizados_pct")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.resumen.finalizados_pct", v)} />
            <Field label="Finalizados (cantidad)" type="number" value={getByPath(formData, "estudiantes_graduados.servicio_social.resumen.finalizados_count")} onChange={(v) => updateField("estudiantes_graduados.servicio_social.resumen.finalizados_count", v)} />
          </div>
        </Section>

        <Section title="Proyección social · Programas">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 p-4 space-y-4">
              <h3 className="text-lg font-bold text-slate-800">Nexus</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Instituciones visitadas" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.nexus.instituciones_visitadas_count")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.nexus.instituciones_visitadas_count", v)} />
                <Field label="Estudiantes beneficiados" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.nexus.estudiantes_beneficiados_count")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.nexus.estudiantes_beneficiados_count", v)} />
                <Field label="Presupuesto (USD)" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.nexus.presupuesto_usd")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.nexus.presupuesto_usd", v)} />
                <Field label="Ejecutado (USD)" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.nexus.ejecutado_usd")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.nexus.ejecutado_usd", v)} />
                <Field label="Ejecución (%)" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.nexus.ejecucion_pct")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.nexus.ejecucion_pct", v)} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 space-y-4">
              <h3 className="text-lg font-bold text-slate-800">USOVerde</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Comunidades atendidas" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.usoverde.comunidades_atendidas_count")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.usoverde.comunidades_atendidas_count", v)} />
                <Field label="Personas beneficiadas" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.usoverde.personas_beneficiadas_count")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.usoverde.personas_beneficiadas_count", v)} />
                <Field label="Presupuesto (USD)" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.usoverde.presupuesto_usd")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.usoverde.presupuesto_usd", v)} />
                <Field label="Ejecutado (USD)" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.usoverde.ejecutado_usd")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.usoverde.ejecutado_usd", v)} />
                <Field label="Ejecución (%)" type="number" value={getByPath(formData, "estudiantes_graduados.proyeccion_social.programas.usoverde.ejecucion_pct")} onChange={(v) => updateField("estudiantes_graduados.proyeccion_social.programas.usoverde.ejecucion_pct", v)} />
              </div>
            </div>
          </div>
        </Section>

        <Section title="Proyección social · Impacto comparativo">
          <div className="space-y-4">
            {getByPath(
              formData,
              "estudiantes_graduados.proyeccion_social.charts.impacto_comparativo",
              []
            ).map((item, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 p-4 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-end">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.proyeccion_social.charts.impacto_comparativo.${index}.label`,
                        v
                      )
                    }
                  />

                  <Field
                    label="Valor 2024"
                    type="number"
                    value={item.values?.[0] ?? 0}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.proyeccion_social.charts.impacto_comparativo.${index}.values.0`,
                        v
                      )
                    }
                  />

                  <Field
                    label="Valor 2025"
                    type="number"
                    value={item.values?.[1] ?? 0}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.proyeccion_social.charts.impacto_comparativo.${index}.values.1`,
                        v
                      )
                    }
                  />

                  <Field
                    label="Valor 2026"
                    type="number"
                    value={item.values?.[2] ?? 0}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.proyeccion_social.charts.impacto_comparativo.${index}.values.2`,
                        v
                      )
                    }
                  />

                  <Field
                    label="Máximo"
                    type="number"
                    value={item.max ?? 0}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.proyeccion_social.charts.impacto_comparativo.${index}.max`,
                        v
                      )
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeItem(
                      "estudiantes_graduados.proyeccion_social.charts.impacto_comparativo",
                      index
                    )
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar dato
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem(
                  "estudiantes_graduados.proyeccion_social.charts.impacto_comparativo",
                  {
                    label: "",
                    values: [0, 0, 0],
                    max: 100,
                  }
                )
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar dato
            </button>
          </div>
        </Section>

        <Section title="Deportes · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Disciplinas activas" type="number" value={getByPath(formData, "estudiantes_graduados.deportes.kpis.disciplinas_activas_count")} onChange={(v) => updateField("estudiantes_graduados.deportes.kpis.disciplinas_activas_count", v)} />
            <Field label="Atletas selección" type="number" value={getByPath(formData, "estudiantes_graduados.deportes.kpis.atletas_seleccion_count")} onChange={(v) => updateField("estudiantes_graduados.deportes.kpis.atletas_seleccion_count", v)} />
            <Field label="Uso gimnasio (%)" type="number" value={getByPath(formData, "estudiantes_graduados.deportes.kpis.uso_gimnasio_pct")} onChange={(v) => updateField("estudiantes_graduados.deportes.kpis.uso_gimnasio_pct", v)} />
            <Field label="Torneos" type="number" value={getByPath(formData, "estudiantes_graduados.deportes.kpis.torneos_count")} onChange={(v) => updateField("estudiantes_graduados.deportes.kpis.torneos_count", v)} />
          </div>
        </Section>

        <Section title="Deportes · Disciplinas">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.deportes.disciplinas.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8"><Field label="Disciplina" value={item.label} onChange={(v) => updateField(`estudiantes_graduados.deportes.disciplinas.items.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Cantidad" type="number" value={item.count} onChange={(v) => updateField(`estudiantes_graduados.deportes.disciplinas.items.${index}.count`, v)} /></div>
                <div className="md:col-span-1"><button type="button" onClick={() => removeItem("estudiantes_graduados.deportes.disciplinas.items", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.deportes.disciplinas.items", { label: "", count: 0 })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar disciplina</button>
          </div>
        </Section>

        <Section title="Deportes · Logros">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
            <Field label="Ciclo" value={getByPath(formData, "estudiantes_graduados.deportes.logros.ciclo")} onChange={(v) => updateField("estudiantes_graduados.deportes.logros.ciclo", v)} />
          </div>
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.deportes.logros.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-11"><Field label="Logro" value={item.label} onChange={(v) => updateField(`estudiantes_graduados.deportes.logros.items.${index}.label`, v)} /></div>
                <div className="md:col-span-1"><button type="button" onClick={() => removeItem("estudiantes_graduados.deportes.logros.items", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.deportes.logros.items", { label: "" })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar logro</button>
          </div>
        </Section>

        <Section title="Graduados · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="Graduados" type="number" value={getByPath(formData, "estudiantes_graduados.graduados.kpis.graduados_count")} onChange={(v) => updateField("estudiantes_graduados.graduados.kpis.graduados_count", v)} />
            <Field label="Egresados" type="number" value={getByPath(formData, "estudiantes_graduados.graduados.kpis.egresados_count")} onChange={(v) => updateField("estudiantes_graduados.graduados.kpis.egresados_count", v)} />
            <Field label="Empleabilidad (%)" type="number" value={getByPath(formData, "estudiantes_graduados.graduados.kpis.empleabilidad_pct")} onChange={(v) => updateField("estudiantes_graduados.graduados.kpis.empleabilidad_pct", v)} />
            <Field label="Participación alumni eventos" type="number" value={getByPath(formData, "estudiantes_graduados.graduados.kpis.participacion_alumni_eventos_count")} onChange={(v) => updateField("estudiantes_graduados.graduados.kpis.participacion_alumni_eventos_count", v)} />
          </div>
        </Section>

        <Section title="Graduados · Asistencia alumni trimestral">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.graduados.charts.asistencia_alumni_trimestral", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8"><Field label="Periodo" value={item.label} onChange={(v) => updateField(`estudiantes_graduados.graduados.charts.asistencia_alumni_trimestral.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`estudiantes_graduados.graduados.charts.asistencia_alumni_trimestral.${index}.value`, v)} /></div>
                <div className="md:col-span-1"><button type="button" onClick={() => removeItem("estudiantes_graduados.graduados.charts.asistencia_alumni_trimestral", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.graduados.charts.asistencia_alumni_trimestral", { label: "", value: 0 })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar trimestre</button>
          </div>
        </Section>

        <Section title="Admisión · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field
              label="Preuniversitario inscritos"
              type="number"
              value={getByPath(formData, "estudiantes_graduados.admision.kpis.preuniversitario_inscritos_count")}
              onChange={(v) => updateField("estudiantes_graduados.admision.kpis.preuniversitario_inscritos_count", v)}
            />
            <Field
              label="Reingresos"
              type="number"
              value={getByPath(formData, "estudiantes_graduados.admision.kpis.reingresos_count")}
              onChange={(v) => updateField("estudiantes_graduados.admision.kpis.reingresos_count", v)}
            />
            <Field
              label="Tiempo respuesta (horas)"
              type="number"
              value={getByPath(formData, "estudiantes_graduados.admision.kpis.tiempo_respuesta_horas")}
              onChange={(v) => updateField("estudiantes_graduados.admision.kpis.tiempo_respuesta_horas", v)}
            />
            <Field
              label="Deserción ingreso (%)"
              type="number"
              value={getByPath(formData, "estudiantes_graduados.admision.kpis.desercion_ingreso_pct")}
              onChange={(v) => updateField("estudiantes_graduados.admision.kpis.desercion_ingreso_pct", v)}
            />
          </div>
        </Section>

        <Section title="Admisión · Comparativos">
          <div className="space-y-6">
            {[
              "nuevo_ingreso_total",
              "preuniversitario",
              "exoneraciones",
              "equivalencias",
              "reingresos",
            ].map((key) => (
              <div key={key} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                  <Field
                    label="Título"
                    value={getByPath(formData, `estudiantes_graduados.admision.comparativos.${key}.title`)}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.comparativos.${key}.title`, v)}
                  />
                  <Field
                    label="Valor 2024"
                    type="number"
                    value={getByPath(formData, `estudiantes_graduados.admision.comparativos.${key}.values.0`, 0)}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.comparativos.${key}.values.0`, v)}
                  />
                  <Field
                    label="Valor 2025"
                    type="number"
                    value={getByPath(formData, `estudiantes_graduados.admision.comparativos.${key}.values.1`, 0)}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.comparativos.${key}.values.1`, v)}
                  />
                  <Field
                    label="Valor 2026"
                    type="number"
                    value={getByPath(formData, `estudiantes_graduados.admision.comparativos.${key}.values.2`, 0)}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.comparativos.${key}.values.2`, v)}
                  />
                  <Field
                    label="Máximo"
                    type="number"
                    value={getByPath(formData, `estudiantes_graduados.admision.comparativos.${key}.max`, 100)}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.comparativos.${key}.max`, v)}
                  />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Admisión · Tabla por carreras">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Título"
                value={getByPath(formData, "estudiantes_graduados.admision.tabla_carreras.title")}
                onChange={(v) => updateField("estudiantes_graduados.admision.tabla_carreras.title", v)}
              />
            </div>

            {getByPath(formData, "estudiantes_graduados.admision.tabla_carreras.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                  <Field
                    label="Carrera"
                    value={row?.[0] ?? ""}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.tabla_carreras.rows.${index}.0`, v)}
                  />
                  <Field
                    label="Pre-U"
                    type="number"
                    value={row?.[1] ?? 0}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.tabla_carreras.rows.${index}.1`, v)}
                  />
                  <Field
                    label="Exonerados"
                    type="number"
                    value={row?.[2] ?? 0}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.tabla_carreras.rows.${index}.2`, v)}
                  />
                  <Field
                    label="Equivalencias"
                    type="number"
                    value={row?.[3] ?? 0}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.tabla_carreras.rows.${index}.3`, v)}
                  />
                  <Field
                    label="Reingresos"
                    type="number"
                    value={row?.[4] ?? 0}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.tabla_carreras.rows.${index}.4`, v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem("estudiantes_graduados.admision.tabla_carreras.rows", index)}
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar fila
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem("estudiantes_graduados.admision.tabla_carreras.rows", ["", 0, 0, 0, 0])
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar fila
            </button>
          </div>
        </Section>

        <Section title="Admisión · Alertas">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.admision.alertas.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-3">
                  <SelectField
                    label="Tone"
                    value={item.tone}
                    options={["danger", "warning", "info", "good", "neutral"]}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.alertas.items.${index}.tone`, v)}
                  />
                </div>
                <div className="md:col-span-5">
                  <Field
                    label="Etiqueta"
                    value={item.label}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.alertas.items.${index}.label`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    value={item.value}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.alertas.items.${index}.value`, v)}
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem("estudiantes_graduados.admision.alertas.items", index)}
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
                addItem("estudiantes_graduados.admision.alertas.items", {
                  tone: "warning",
                  label: "",
                  value: "",
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar alerta
            </button>
          </div>
        </Section>

        <Section title="Admisión · Procedencia">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Título"
                value={getByPath(formData, "estudiantes_graduados.admision.procedencia.title")}
                onChange={(v) => updateField("estudiantes_graduados.admision.procedencia.title", v)}
              />
            </div>

            <div className="space-y-4">
              {getByPath(formData, "estudiantes_graduados.admision.procedencia.segments", []).map((segment, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                  <div className="md:col-span-4">
                    <Field
                      label="Etiqueta"
                      value={segment.label}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.procedencia.segments.${index}.label`, v)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Valor"
                      type="number"
                      value={segment.value}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.procedencia.segments.${index}.value`, v)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Color"
                      value={segment.color}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.procedencia.segments.${index}.color`, v)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() => removeItem("estudiantes_graduados.admision.procedencia.segments", index)}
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
                  addItem("estudiantes_graduados.admision.procedencia.segments", {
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
          </div>
        </Section>

        <Section title="Admisión · Top instituciones">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.admision.procedencia.top_instituciones.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8">
                  <Field
                    label="Institución"
                    value={item.name}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.procedencia.top_instituciones.items.${index}.name`, v)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Field
                    label="Valor"
                    type="number"
                    value={item.value}
                    onChange={(v) => updateField(`estudiantes_graduados.admision.procedencia.top_instituciones.items.${index}.value`, v)}
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem("estudiantes_graduados.admision.procedencia.top_instituciones.items", index)}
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
                addItem("estudiantes_graduados.admision.procedencia.top_instituciones.items", {
                  name: "",
                  value: 0,
                })
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar institución
            </button>
          </div>
        </Section>

        <Section title="Admisión · Canales de captación">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Título"
                value={getByPath(formData, "estudiantes_graduados.admision.canales_captacion.title")}
                onChange={(v) => updateField("estudiantes_graduados.admision.canales_captacion.title", v)}
              />
            </div>

            <div className="space-y-4">
              {getByPath(formData, "estudiantes_graduados.admision.canales_captacion.items", []).map((item, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                    <Field
                      label="Icono"
                      value={item.icon}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.canales_captacion.items.${index}.icon`, v)}
                    />
                    <Field
                      label="Título"
                      value={item.title}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.canales_captacion.items.${index}.title`, v)}
                    />
                    <Field
                      label="Subtítulo"
                      value={item.subtitle}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.canales_captacion.items.${index}.subtitle`, v)}
                    />
                    <Field
                      label="Porcentaje"
                      type="number"
                      value={item.pct}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.canales_captacion.items.${index}.pct`, v)}
                    />
                    <SelectField
                      label="Tone"
                      value={item.tone}
                      options={["blue", "purple", "green", "amber"]}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.canales_captacion.items.${index}.tone`, v)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem("estudiantes_graduados.admision.canales_captacion.items", index)}
                    className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Eliminar canal
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  addItem("estudiantes_graduados.admision.canales_captacion.items", {
                    icon: "🔗",
                    title: "",
                    subtitle: "",
                    pct: 0,
                    tone: "blue",
                  })
                }
                className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
              >
                Agregar canal
              </button>
            </div>
          </div>
        </Section>

        <Section title="Admisión · Residencia">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Título"
                value={getByPath(formData, "estudiantes_graduados.admision.residencia.title")}
                onChange={(v) => updateField("estudiantes_graduados.admision.residencia.title", v)}
              />
            </div>

            <div className="space-y-4">
              {getByPath(formData, "estudiantes_graduados.admision.residencia.items", []).map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                  <div className="md:col-span-5">
                    <Field
                      label="Etiqueta"
                      value={item.label}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.residencia.items.${index}.label`, v)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Porcentaje"
                      type="number"
                      value={item.pct}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.residencia.items.${index}.pct`, v)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Color"
                      value={item.color}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.residencia.items.${index}.color`, v)}
                    />
                  </div>
                  <div className="md:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeItem("estudiantes_graduados.admision.residencia.items", index)}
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
                  addItem("estudiantes_graduados.admision.residencia.items", {
                    label: "",
                    pct: 0,
                    color: "bg-emerald-500",
                  })
                }
                className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
              >
                Agregar residencia
              </button>
            </div>
          </div>
        </Section>

        <Section title="Admisión · Condición laboral">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field
                label="Título"
                value={getByPath(formData, "estudiantes_graduados.admision.condicion_laboral.title")}
                onChange={(v) => updateField("estudiantes_graduados.admision.condicion_laboral.title", v)}
              />
              <Field
                label="Total"
                value={getByPath(formData, "estudiantes_graduados.admision.condicion_laboral.total")}
                onChange={(v) => updateField("estudiantes_graduados.admision.condicion_laboral.total", v)}
              />
              <Field
                label="Mensaje"
                value={getByPath(formData, "estudiantes_graduados.admision.condicion_laboral.mensaje")}
                onChange={(v) => updateField("estudiantes_graduados.admision.condicion_laboral.mensaje", v)}
              />
            </div>

            <div className="space-y-4">
              {getByPath(formData, "estudiantes_graduados.admision.condicion_laboral.segments", []).map((segment, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                  <div className="md:col-span-4">
                    <Field
                      label="Etiqueta"
                      value={segment.label}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.condicion_laboral.segments.${index}.label`, v)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Valor"
                      type="number"
                      value={segment.value}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.condicion_laboral.segments.${index}.value`, v)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Field
                      label="Color"
                      value={segment.color}
                      onChange={(v) => updateField(`estudiantes_graduados.admision.condicion_laboral.segments.${index}.color`, v)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() => removeItem("estudiantes_graduados.admision.condicion_laboral.segments", index)}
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
                  addItem("estudiantes_graduados.admision.condicion_laboral.segments", {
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
          </div>
        </Section>

        <Section title="Datos generales · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Field label="NPS global" type="number" value={getByPath(formData, "estudiantes_graduados.datos_generales.kpis.nps_global")} onChange={(v) => updateField("estudiantes_graduados.datos_generales.kpis.nps_global", v)} />
            <Field label="Estudiantes en riesgo" type="number" value={getByPath(formData, "estudiantes_graduados.datos_generales.kpis.estudiantes_riesgo_count")} onChange={(v) => updateField("estudiantes_graduados.datos_generales.kpis.estudiantes_riesgo_count", v)} />
            <Field label="Mallas irregulares (%)" type="number" value={getByPath(formData, "estudiantes_graduados.datos_generales.kpis.mallas_irregulares_pct")} onChange={(v) => updateField("estudiantes_graduados.datos_generales.kpis.mallas_irregulares_pct", v)} />
            <Field label="Pasantías activas" type="number" value={getByPath(formData, "estudiantes_graduados.datos_generales.kpis.pasantias_activas_count")} onChange={(v) => updateField("estudiantes_graduados.datos_generales.kpis.pasantias_activas_count", v)} />
          </div>
        </Section>

        <Section title="Datos generales · Satisfacción">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.datos_generales.satisfaccion.items", []).map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-8"><Field label="Etiqueta" value={item.label} onChange={(v) => updateField(`estudiantes_graduados.datos_generales.satisfaccion.items.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Valor" type="number" value={item.value} onChange={(v) => updateField(`estudiantes_graduados.datos_generales.satisfaccion.items.${index}.value`, v)} /></div>
                <div className="md:col-span-1"><button type="button" onClick={() => removeItem("estudiantes_graduados.datos_generales.satisfaccion.items", index)} className="w-full rounded-xl px-3 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">X</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.datos_generales.satisfaccion.items", { label: "", value: 0 })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar indicador</button>
          </div>
        </Section>

        <Section title="Datos generales · Seguimiento deserción">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.datos_generales.seguimiento_desercion.segments", []).map((segment, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end rounded-2xl border border-slate-200 p-4">
                <div className="md:col-span-4"><Field label="Etiqueta" value={segment.label} onChange={(v) => updateField(`estudiantes_graduados.datos_generales.seguimiento_desercion.segments.${index}.label`, v)} /></div>
                <div className="md:col-span-3"><Field label="Valor" type="number" value={segment.value} onChange={(v) => updateField(`estudiantes_graduados.datos_generales.seguimiento_desercion.segments.${index}.value`, v)} /></div>
                <div className="md:col-span-3"><Field label="Color" value={segment.color} onChange={(v) => updateField(`estudiantes_graduados.datos_generales.seguimiento_desercion.segments.${index}.color`, v)} /></div>
                <div className="md:col-span-2"><button type="button" onClick={() => removeItem("estudiantes_graduados.datos_generales.seguimiento_desercion.segments", index)} className="w-full rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Eliminar</button></div>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.datos_generales.seguimiento_desercion.segments", { label: "", value: 0, color: "#22c55e" })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar segmento</button>
          </div>
        </Section>

        <Section title="Datos generales · Pasantías y mentorías">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Pasantes activos"
              type="number"
              value={getByPath(formData, "estudiantes_graduados.datos_generales.pasantias_mentorias.pasantes_activos_count")}
              onChange={(v) =>
                updateField(
                  "estudiantes_graduados.datos_generales.pasantias_mentorias.pasantes_activos_count",
                  v
                )
              }
            />
            <Field
              label="Mentores activos"
              type="number"
              value={getByPath(formData, "estudiantes_graduados.datos_generales.pasantias_mentorias.mentores_activos_count")}
              onChange={(v) =>
                updateField(
                  "estudiantes_graduados.datos_generales.pasantias_mentorias.mentores_activos_count",
                  v
                )
              }
            />
          </div>
        </Section>

        <Section title="Datos generales · Empresas aliadas">
          <div className="space-y-4">
            {getByPath(
              formData,
              "estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items",
              []
            ).map((item, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 p-4 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Field
                    label="Iniciales"
                    value={item.initials}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items.${index}.initials`,
                        v
                      )
                    }
                  />
                  <Field
                    label="Empresa"
                    value={item.name}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items.${index}.name`,
                        v
                      )
                    }
                  />
                  <Field
                    label="Etiqueta"
                    value={item.tag}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items.${index}.tag`,
                        v
                      )
                    }
                  />
                  <SelectField
                    label="Tone"
                    value={item.tagTone}
                    options={["blue", "green"]}
                    onChange={(v) =>
                      updateField(
                        `estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items.${index}.tagTone`,
                        v
                      )
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeItem(
                      "estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items",
                      index
                    )
                  }
                  className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                >
                  Eliminar empresa
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                addItem(
                  "estudiantes_graduados.datos_generales.pasantias_mentorias.empresas_aliadas.items",
                  {
                    initials: "",
                    name: "",
                    tag: "",
                    tagTone: "blue",
                  }
                )
              }
              className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800"
            >
              Agregar empresa
            </button>
          </div>
        </Section>

        <Section title="Datos generales · Inscritos por ciclo">
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 p-4 space-y-4">
              <h3 className="text-lg font-bold text-slate-800">Nuevo ingreso</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Field
                  label="Valor 2024"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.values.0", 0)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.values.0",
                      v
                    )
                  }
                />
                <Field
                  label="Valor 2025"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.values.1", 0)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.values.1",
                      v
                    )
                  }
                />
                <Field
                  label="Valor 2026"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.values.2", 0)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.values.2",
                      v
                    )
                  }
                />
                <Field
                  label="Máximo"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.max", 100)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.nuevo_ingreso.max",
                      v
                    )
                  }
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 space-y-4">
              <h3 className="text-lg font-bold text-slate-800">Antiguo ingreso</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Field
                  label="Valor 2024"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.values.0", 0)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.values.0",
                      v
                    )
                  }
                />
                <Field
                  label="Valor 2025"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.values.1", 0)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.values.1",
                      v
                    )
                  }
                />
                <Field
                  label="Valor 2026"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.values.2", 0)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.values.2",
                      v
                    )
                  }
                />
                <Field
                  label="Máximo"
                  type="number"
                  value={getByPath(formData, "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.max", 100)}
                  onChange={(v) =>
                    updateField(
                      "estudiantes_graduados.datos_generales.inscritos_por_ciclo.antiguo_ingreso.max",
                      v
                    )
                  }
                />
              </div>
            </div>
          </div>
        </Section>

        <Section title="Acreditación · KPIs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Indicadores totales" type="number" value={getByPath(formData, "estudiantes_graduados.acreditacion.kpis.indicadores_totales_count")} onChange={(v) => updateField("estudiantes_graduados.acreditacion.kpis.indicadores_totales_count", v)} />
            <Field label="Cumplimiento global (%)" type="number" value={getByPath(formData, "estudiantes_graduados.acreditacion.kpis.cumplimiento_global_pct")} onChange={(v) => updateField("estudiantes_graduados.acreditacion.kpis.cumplimiento_global_pct", v)} />
            <Field label="Alertas" type="number" value={getByPath(formData, "estudiantes_graduados.acreditacion.kpis.alertas_count")} onChange={(v) => updateField("estudiantes_graduados.acreditacion.kpis.alertas_count", v)} />
          </div>
        </Section>

        <Section title="Acreditación · Matriz">
          <div className="space-y-4">
            {getByPath(formData, "estudiantes_graduados.acreditacion.matriz.rows", []).map((row, index) => (
              <div key={index} className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <Field label="Dimensión" value={row.dimension} onChange={(v) => updateField(`estudiantes_graduados.acreditacion.matriz.rows.${index}.dimension`, v)} />
                  <Field label="Criterio" value={row.criterio} onChange={(v) => updateField(`estudiantes_graduados.acreditacion.matriz.rows.${index}.criterio`, v)} />
                  <Field label="Indicador" value={row.indicador} onChange={(v) => updateField(`estudiantes_graduados.acreditacion.matriz.rows.${index}.indicador`, v)} />
                  <SelectField label="Tipo asociación" value={row.asocType} options={["Proy", "Prod", "Conv"]} onChange={(v) => updateField(`estudiantes_graduados.acreditacion.matriz.rows.${index}.asocType`, v)} />
                  <Field label="Asociación" value={row.asociacion} onChange={(v) => updateField(`estudiantes_graduados.acreditacion.matriz.rows.${index}.asociacion`, v)} />
                  <SelectField label="Estado" value={row.estado} options={["Cumple", "En Proceso", "No Cumple"]} onChange={(v) => updateField(`estudiantes_graduados.acreditacion.matriz.rows.${index}.estado`, v)} />
                </div>
                <button type="button" onClick={() => removeItem("estudiantes_graduados.acreditacion.matriz.rows", index)} className="rounded-xl px-4 py-3 font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Eliminar fila</button>
              </div>
            ))}
            <button type="button" onClick={() => addItem("estudiantes_graduados.acreditacion.matriz.rows", { dimension: "", criterio: "", indicador: "", asocType: "Proy", asociacion: "", estado: "Cumple" })} className="rounded-xl px-4 py-3 font-semibold bg-slate-900 text-white hover:bg-slate-800">Agregar fila</button>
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
