export default function SummaryTableCard({
  title = "RESUMEN DIMENSIÓN 3: PLANTA Y ROTACIÓN",
  items = [],
  columns = 2, 
  className = "",
}) {
  
  const cols = Array.from({ length: columns }, () => []);
  items.forEach((it, idx) => cols[idx % columns].push(it));

  return (
    <section
      className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}
    >
      <div className="px-6 pt-5 pb-3">
        <h3 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">
          {title}
        </h3>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-${columns} gap-0`}>
        {cols.map((colItems, cIdx) => (
          <div
            key={cIdx}
            className={`px-6 pb-5 ${cIdx > 0 ? "md:border-l md:border-slate-200" : ""}`}
          >
            {colItems.map((row, rIdx) => (
              <Row
                key={`${cIdx}-${rIdx}`}
                label={row.label}
                value={row.value}
                valueClass={row.valueClass}
                isLast={rIdx === colItems.length - 1}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Row({ label, value, valueClass = "text-slate-900", isLast }) {
  return (
    <div className={`py-4 ${!isLast ? "border-b border-slate-200" : ""}`}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-slate-600">{label}</span>
        <span className={`text-lg font-extrabold ${valueClass}`}>{value}</span>
      </div>
    </div>
  );
}