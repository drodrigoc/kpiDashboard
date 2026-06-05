export default function ProgressBar({ label, left, right, pct = 60, tone = "blue" }) {
  const bar = tone === "green" ? "bg-emerald-600" : "bg-blue-600";
  const clamped = Math.max(0, Math.min(100, pct));

  return (
    <div className="mt-4">
      <div className="text-xs font-bold text-slate-600">{label}</div>
      <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${bar}`} style={{ width: `${clamped}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}