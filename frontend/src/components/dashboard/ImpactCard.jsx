import MiniBars from "./MiniBars.jsx";

export default function ImpactCard({
  title,
  tone = "blue",
  values = [],
  min = 0,
  max,
  labels, // opcional para MiniBars
}) {
  const titleTone = tone === "green" ? "text-emerald-700" : "text-slate-900";

  let variation = 0;
  let variationText = "0%";
  let variationTone = "text-slate-500";

  if (values.length >= 2) {
    const last = values[values.length - 1];
    const prev = values[values.length - 2];

    if (prev !== 0) variation = ((last - prev) / prev) * 100;

    const sign = variation >= 0 ? "+" : "";
    variationText = `${sign}${variation.toFixed(1)}%`;

    if (variation > 0) variationTone = "text-emerald-600";
    else if (variation < 0) variationTone = "text-rose-600";
  }

  // Etiqueta dinámica para el texto "Var."
  const varLabel =
    values.length >= 2
      ? `Var. ${labels?.[values.length - 2] ?? "Prev"}-${labels?.[values.length - 1] ?? "Act"}`
      : "Var.";

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`text-sm font-extrabold ${titleTone}`}>{title}</div>
        <div className="text-slate-300">≡</div>
      </div>

      <MiniBars values={values} tone={tone} min={min} max={max} showValues labels={labels} />

      <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
        <span>{varLabel}</span>
        <span className={`font-extrabold ${variationTone}`}>{variationText}</span>
      </div>
    </div>
  );
}