export default function KpiCard({
  icon,
  title,
  value,
  subtitle,
  delta,          
  deltaType = "up" 
}) {
  const deltaStyles =
    deltaType === "up"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : "bg-rose-50 text-rose-700 border-rose-100";

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="h-12 w-12 rounded-2xl bg-slate-50 border border-slate-200 grid place-items-center text-xl">
          {icon}
        </div>

        {delta && (
          <div className={`px-3 py-1 rounded-full text-xs font-bold border ${deltaStyles}`}>
            {deltaType === "up" ? "↗" : "↘"} {delta}
          </div>
        )}
      </div>

      <div className="mt-5 text-xs font-extrabold tracking-widest text-slate-400 uppercase">
        {title}
      </div>
      <div className="mt-2 text-3xl font-extrabold text-slate-900">{value}</div>
      <div className="mt-1 text-sm text-slate-500">{subtitle}</div>
    </div>
  );
}