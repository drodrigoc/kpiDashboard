// components/dashboard/forms/FieldNumber.jsx

export default function FieldNumber({
  label,
  hint,
  value,
  onChange,
  suffix,
  min = 0,
  max,
}) {
  return (
    <label className="block">
      <div className="flex items-end justify-between gap-3">
        <div className="text-sm font-extrabold text-slate-700">
          {label}
        </div>

        {hint && (
          <div className="text-xs text-slate-500">
            {hint}
          </div>
        )}
      </div>

      <div className="mt-2 relative">
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-100"
        />

        {suffix && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">
            {suffix}
          </div>
        )}
      </div>
    </label>
  );
}