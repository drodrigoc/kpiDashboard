export default function Donut({
  total = "3,300",
  segments = [
    { label: "Antiguo Ingreso", value: 86, color: "#2563eb" },
    { label: "Nuevo Ingreso", value: 14, color: "#22c55e" },
  ],
  trackColor = "#eef2f7",
}) {
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;

  // Construye conic-gradient
  let acc = 0;
  const stops = segments.map((s) => {
    const start = (acc / sum) * 100;
    acc += s.value;
    const end = (acc / sum) * 100;
    return `${s.color} ${start}% ${end}%`;
  });

  const bg = `conic-gradient(${stops.join(", ")}, ${trackColor} ${Math.min(
    100,
    (acc / sum) * 100
  )}% 100%)`;

  return (
    <div className="flex items-center justify-center">
      <div className="h-44 w-44 rounded-full" style={{ background: bg }} aria-label="Distribución">
        <div className="h-full w-full grid place-items-center">
          <div className="h-32 w-32 rounded-full bg-white grid place-items-center border border-slate-100">
            <div className="text-center">
              <div className="text-2xl font-extrabold text-slate-900">{total}</div>
              <div className="text-xs text-slate-500">Total</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}