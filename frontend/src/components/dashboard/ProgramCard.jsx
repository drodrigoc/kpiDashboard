import StatTile from "./StatTile.jsx";
import ProgressBar from "./ProgressBar.jsx";

export default function ProgramCard({
  title,
  icon,
  tone = "blue",
  stats = [],
  progressLabel,
  progressLeft,
  progressRight,
  progressPct,
  watermark,
}) {
  const headerTone = tone === "green" ? "text-emerald-700" : "text-blue-700";
  const bg = tone === "green" ? "bg-emerald-50" : "bg-blue-50";

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      {/* Watermark */}
      <div className="absolute -right-8 -top-8 text-slate-200 opacity-60 pointer-events-none select-none">
        <div className="text-[120px] leading-none">{watermark}</div>
      </div>

      <div className="flex items-center gap-3">
        <div className={`h-10 w-10 rounded-2xl ${bg} grid place-items-center`}>
          <span className="text-lg">{icon}</span>
        </div>
        <div className={`text-base font-extrabold ${headerTone}`}>{title}</div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        {stats.map((s) => (
          <StatTile key={s.label} value={s.value} label={s.label} tone={tone} />
        ))}
      </div>

      <ProgressBar
        label={progressLabel}
        left={progressLeft}
        right={progressRight}
        pct={progressPct}
        tone={tone}
      />
    </div>
  );
}