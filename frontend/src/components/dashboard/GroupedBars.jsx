export default function GroupedBars({ data, aKey = "asignado", bKey = "ejecutado", xKey = "mes" }) {
  // SVG responsive via viewBox
  const W = 980;
  const H = 320;
  const P = { l: 56, r: 18, t: 18, b: 46 };

  const innerW = W - P.l - P.r;
  const innerH = H - P.t - P.b;

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [Number(d[aKey] ?? 0), Number(d[bKey] ?? 0)])
  );

  // ticks
  const ticks = 4;
  const tickVals = Array.from({ length: ticks + 1 }, (_, i) => (maxVal * i) / ticks);

  const xStep = innerW / Math.max(1, data.length);
  const groupW = Math.min(120, xStep * 0.72);
  const barGap = Math.max(6, groupW * 0.08);
  const barW = (groupW - barGap) / 2;

  const y = (v) => P.t + innerH - (Number(v) / maxVal) * innerH;

  return (
    <div className="w-full">
      {/* Leyenda */}
      <div className="flex items-center justify-end gap-5 text-sm mb-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-blue-600" />
          <span className="text-slate-700">Asignado</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
          <span className="text-slate-700">Ejecutado</span>
        </div>
      </div>

      <svg className="w-full h-[320px]" viewBox={`0 0 ${W} ${H}`} role="img">
        {/* Grid + Y ticks */}
        {tickVals.map((tv, i) => {
          const yy = y(tv);
          return (
            <g key={i}>
              <line
                x1={P.l}
                x2={W - P.r}
                y1={yy}
                y2={yy}
                stroke="#e2e8f0"
                strokeDasharray="4 6"
              />
              <text
                x={P.l - 10}
                y={yy + 4}
                textAnchor="end"
                fontSize="11"
                fill="#94a3b8"
              >
                {Math.round(tv).toString()}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, idx) => {
          const cx = P.l + xStep * idx + xStep / 2;
          const gx = cx - groupW / 2;

          const aVal = Number(d[aKey] ?? 0);
          const bVal = Number(d[bKey] ?? 0);

          const aY = y(aVal);
          const bY = y(bVal);

          const aH = P.t + innerH - aY;
          const bH = P.t + innerH - bY;

          return (
            <g key={idx}>
              {/* Asignado */}
              <rect
                x={gx}
                y={aY}
                width={barW}
                height={aH}
                rx="10"
                fill="#2563eb"
                opacity="0.95"
              />
              {/* Ejecutado */}
              <rect
                x={gx + barW + barGap}
                y={bY}
                width={barW}
                height={bH}
                rx="10"
                fill="#10b981"
                opacity="0.95"
              />

              {/* X label */}
              <text
                x={cx}
                y={H - 18}
                textAnchor="middle"
                fontSize="12"
                fill="#64748b"
              >
                {String(d[xKey] ?? "")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}