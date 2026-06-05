export default function MiniBars({
  values = [],
  tone = "blue",
  min = 0,
  max, // opcional
  showValues = true,
  labels, // opcional: ["2024","2025","2026"]
}) {
  if (!values.length) return null;

  const barClass = tone === "green" ? "bg-emerald-500" : "bg-blue-500";

  const computedMax = max ?? Math.max(...values);
  const range = computedMax - min || 1;

  return (
    <div className="mt-6">
      <div className="flex items-end gap-4 h-32">
        {values.map((v, i) => {
          const normalized = ((v - min) / range) * 100;
          const height = Math.max(4, Math.min(100, normalized));

          const year =
            labels?.[i] ?? (i === 0 ? "2024" : i === 1 ? "2025" : "2026");

          return (
            <div key={i} className="flex-1 flex flex-col items-center">
              {showValues && (
                <div className="mb-2 text-xs font-extrabold text-slate-500">
                  {v}
                </div>
              )}

              <div className="w-full h-24 rounded-2xl bg-slate-50 border border-slate-100 flex items-end overflow-hidden">
                <div
                  className={`w-full ${barClass} rounded-2xl transition-all duration-500`}
                  style={{ height: `${height}%` }}
                />
              </div>

              <div className="mt-2 text-[10px] font-bold text-slate-400">
                {year}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}