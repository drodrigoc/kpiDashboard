// components/dashboard/forms/FormActions.jsx

export default function FormActions({ onSave, onReset }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-end">

      <button
        type="button"
        onClick={onReset}
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
      >
        Restablecer
      </button>

      <button
        type="button"
        onClick={onSave}
        className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-500"
      >
        Guardar
      </button>

    </div>
  );
}