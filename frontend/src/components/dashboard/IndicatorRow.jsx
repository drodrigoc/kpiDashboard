export default function IndicatorRow({
  icon,
  title,
  subtitle,
  rightTop,
  rightBottom,
  rightBottomTone = "muted", 
}) {
  const tone =
    rightBottomTone === "good"
      ? "text-emerald-600"
      : rightBottomTone === "info"
      ? "text-blue-600"
      : "text-slate-500";

  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-100 p-5">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 grid place-items-center text-xl">
          {icon}
        </div>
        <div>
          <div className="text-base font-bold text-slate-900">{title}</div>
          <div className="text-sm text-slate-500">{subtitle}</div>
        </div>
      </div>

      <div className="text-right">
        <div className="text-sm font-extrabold text-slate-900">{rightTop}</div>
        <div className={`text-xs font-bold ${tone}`}>{rightBottom}</div>
      </div>
    </div>
  );
}