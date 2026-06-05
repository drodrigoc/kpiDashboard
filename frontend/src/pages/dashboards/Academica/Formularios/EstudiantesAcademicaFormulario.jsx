// EstudiantesIngresoMatriculaCapacidadEdit.jsx
import { useEffect, useMemo, useState } from "react";
import Panel from "../../../../components/dashboard/Panel.jsx";
import FormSection from "../../../../components/forms/FormSection.jsx";
import FieldNumber from "../../../../components/forms/FieldNumber.jsx";
import FormActions from "../../../../components/forms/FormActions.jsx";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function EstudiantesIngresoMatriculaCapacidadEdit() {
  /**
   * En producción:
   * - Hidrata estos valores desde tu API (useEffect + fetch) y usa setForm.
   * - En handleSave(), envía los datos al backend (POST/PUT).
   */
  const initialState = {
    // KPIs superiores
    totalEstudiantesActivosValue: 7420,
    nuevoIngresoValue: 980,
    equivalenciasAbsorcionValue: 210,
    usoCapacidadPctValue: 86, // 0-100

    // Tipo de ingreso
    antiguosValue: 6080,
    nuevosValue: 980,
    especialValue: 165,

    // Movimientos del ciclo
    retirosAsignaturasValue: 540,
    retirosCarreraValue: 96,
    cambioAbsorcionValue: 128,
    movimientosMax: 800,

    // Asesorías de ingreso
    asesoriasRealizadasValue: 620,
    asesoriasSolicitadasMax: 800,
    tasaAtencionPct: 76, // 0-100
  };

  const [form, setForm] = useState(initialState);

  // Derivados (solo para ayudas visuales en el formulario)
  const nuevoIngresoPct = useMemo(() => {
    const total = num(form.totalEstudiantesActivosValue);
    const ni = num(form.nuevoIngresoValue);
    return total > 0 ? ((ni / total) * 100).toFixed(1) : "0.0";
  }, [form.totalEstudiantesActivosValue, form.nuevoIngresoValue]);

  const totalIngreso = useMemo(() => {
    return num(form.antiguosValue) + num(form.nuevosValue);
  }, [form.antiguosValue, form.nuevosValue]);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function normalizePayload(raw) {
    const next = {
      ...raw,

      // No negativos
      totalEstudiantesActivosValue: Math.max(0, num(raw.totalEstudiantesActivosValue)),
      nuevoIngresoValue: Math.max(0, num(raw.nuevoIngresoValue)),
      equivalenciasAbsorcionValue: Math.max(0, num(raw.equivalenciasAbsorcionValue)),

      antiguosValue: Math.max(0, num(raw.antiguosValue)),
      nuevosValue: Math.max(0, num(raw.nuevosValue)),
      especialValue: Math.max(0, num(raw.especialValue)),

      retirosAsignaturasValue: Math.max(0, num(raw.retirosAsignaturasValue)),
      retirosCarreraValue: Math.max(0, num(raw.retirosCarreraValue)),
      cambioAbsorcionValue: Math.max(0, num(raw.cambioAbsorcionValue)),
      movimientosMax: Math.max(0, num(raw.movimientosMax)),

      asesoriasRealizadasValue: Math.max(0, num(raw.asesoriasRealizadasValue)),
      asesoriasSolicitadasMax: Math.max(0, num(raw.asesoriasSolicitadasMax)),

      // Porcentajes 0-100
      usoCapacidadPctValue: clamp(num(raw.usoCapacidadPctValue), 0, 100),
      tasaAtencionPct: clamp(num(raw.tasaAtencionPct), 0, 100),
    };

    return next;
  }

  async function handleSave() {
    const payload = normalizePayload(form);

    // Actualiza el estado normalizado para evitar inconsistencias visuales
    setForm(payload);

    await fetch("http://localhost:4000/api/dashboards/estudiantes/ingreso-matricula-capacidad", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
  }

  function handleReset() {
    // Si vas a hidratar desde API, este reset debería recargar desde API.
    setForm(initialState);
  }

  useEffect(() => {
  const periodo = "2026-C1"; // luego lo haces dinámico
  fetch(
    `http://localhost:4000/api/dashboards/estudiantes/ingreso-matricula-capacidad?periodo=${encodeURIComponent(periodo)}`
  )
    .then((r) => r.json())
    .then((data) => setForm(data))
    .catch(() => {
      // si falla, te quedas con defaults
    });
}, []);

  return (
    <section data-view="EstudiantesIngresoMatriculaCapacidadEdit" className="space-y-6">
      {/* Header del formulario */}
      <FormSection
        title="Editar · Ingreso, Matrícula y Capacidad"
        icon="📝"
        subtitle="Completa los campos y guarda. Sugerencia: define máximos (metas/umbrales) con criterios institucionales."
      >
        {/* Ayudas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <div className="text-xs font-extrabold text-slate-500 uppercase">
              Nuevo ingreso (%)
            </div>
            <div className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
              {nuevoIngresoPct}%
            </div>
            <div className="mt-1 text-sm text-slate-500">
              Calculado: nuevo ingreso / total.
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <div className="text-xs font-extrabold text-slate-500 uppercase">
              Total tipo de ingreso
            </div>
            <div className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
              {totalIngreso.toLocaleString()}
            </div>
            <div className="mt-1 text-sm text-slate-500">
              Antiguos + Nuevos (para barras).
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <div className="text-xs font-extrabold text-slate-500 uppercase">
              Validaciones
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Los porcentajes se limitan a 0–100 y los valores negativos se corrigen a 0.
            </div>
          </div>
        </div>

        <div className="mt-6">
          <FormActions onSave={handleSave} onReset={handleReset} />
        </div>
      </FormSection>

      {/* Sección 1: KPIs superiores */}
      <Panel title="KPIs superiores" icon="📌">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <FieldNumber
            label="Total estudiantes"
            hint="Total universidad"
            value={form.totalEstudiantesActivosValue}
            onChange={(v) => update("totalEstudiantesActivosValue", v)}
          />
          <FieldNumber
            label="Nuevo ingreso"
            hint="Recuento ciclo"
            value={form.nuevoIngresoValue}
            onChange={(v) => update("nuevoIngresoValue", v)}
          />
          <FieldNumber
            label="Equivalencias / absorción"
            hint="Recuento ciclo"
            value={form.equivalenciasAbsorcionValue}
            onChange={(v) => update("equivalenciasAbsorcionValue", v)}
          />
          <FieldNumber
            label="Uso de capacidad"
            hint="0–100"
            suffix="%"
            min={0}
            max={100}
            value={form.usoCapacidadPctValue}
            onChange={(v) => update("usoCapacidadPctValue", v)}
          />
        </div>
      </Panel>

      {/* Sección 2: Tipo de ingreso */}
      <Panel title="Tipo de ingreso" icon="🧾">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FieldNumber
            label="Antiguos"
            value={form.antiguosValue}
            onChange={(v) => update("antiguosValue", v)}
          />
          <FieldNumber
            label="Nuevos"
            hint="Para Antiguo vs nuevo"
            value={form.nuevosValue}
            onChange={(v) => update("nuevosValue", v)}
          />
          <FieldNumber
            label="Especial"
            value={form.especialValue}
            onChange={(v) => update("especialValue", v)}
          />
        </div>
      </Panel>

      {/* Sección 3: Movimientos del ciclo */}
      <Panel title="Movimientos del ciclo" icon="📈">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <FieldNumber
            label="Retiros de asignaturas"
            value={form.retirosAsignaturasValue}
            onChange={(v) => update("retirosAsignaturasValue", v)}
          />
          <FieldNumber
            label="Retiros de carrera"
            value={form.retirosCarreraValue}
            onChange={(v) => update("retirosCarreraValue", v)}
          />
          <FieldNumber
            label="Cambio / absorción"
            value={form.cambioAbsorcionValue}
            onChange={(v) => update("cambioAbsorcionValue", v)}
          />
          <FieldNumber
            label="Máximo de referencia"
            hint="Ej. meta: 800"
            value={form.movimientosMax}
            onChange={(v) => update("movimientosMax", v)}
          />
        </div>
      </Panel>

      {/* Sección 4: Asesorías de ingreso */}
      <Panel title="Asesorías de ingreso" icon="💬">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FieldNumber
            label="Asesorías realizadas"
            value={form.asesoriasRealizadasValue}
            onChange={(v) => update("asesoriasRealizadasValue", v)}
          />
          <FieldNumber
            label="Solicitadas (máximo)"
            hint="Atendidas / solicitadas"
            value={form.asesoriasSolicitadasMax}
            onChange={(v) => update("asesoriasSolicitadasMax", v)}
          />
          <FieldNumber
            label="Tasa de atención"
            hint="0–100"
            suffix="%"
            min={0}
            max={100}
            value={form.tasaAtencionPct}
            onChange={(v) => update("tasaAtencionPct", v)}
          />
        </div>
      </Panel>

      {/* Footer acciones */}
      <FormActions onSave={handleSave} onReset={handleReset} />
    </section>
  );
}