function AlertRow({ tone = "red", title, left, right }) {
  const box =
    tone === "red"
      ? "bg-rose-50 border-rose-100"
      : "bg-amber-50 border-amber-100";

  const titleTone = tone === "red" ? "text-rose-700" : "text-amber-700";
  const rightTone = tone === "red" ? "text-rose-700" : "text-amber-700";

  return (
    <div className={`rounded-2xl border ${box} p-4`}>
      <div className={`text-[11px] font-extrabold tracking-widest uppercase ${titleTone}`}>
        {title}
      </div>
      <div className="mt-1 flex items-center justify-between text-sm">
        <span className="text-slate-700">{left}</span>
        <span className={`font-extrabold ${rightTone}`}>{right}</span>
      </div>
    </div>
  );
}

export default function AlertCard({ title, items = [] }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-2xl bg-rose-50 grid place-items-center text-rose-600">
          ⓘ
        </div>
        <div className="text-base font-extrabold text-slate-900">{title}</div>
      </div>

      <div className="mt-5 space-y-3">
        {items.map((it, idx) => (
          <AlertRow key={idx} {...it} />
        ))}
      </div>
    </div>
  );
}