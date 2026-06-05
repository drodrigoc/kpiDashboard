import React from "react";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function buildPath(points) {
  if (!points.length) return "";
  const [p0, ...rest] = points;
  return `M ${p0.x} ${p0.y} ` + rest.map((p) => `L ${p.x} ${p.y}`).join(" ");
}

function ChartSVG({ data, minValue, maxValue, lineColor = "#2563eb" }) {
  const W = 900;
  const H = 280;
  const P = { l: 48, r: 18, t: 18, b: 42 };

  const innerW = W - P.l - P.r;
  const innerH = H - P.t - P.b;

  const safeMin = Number.isFinite(minValue) ? minValue : 0;
  const safeMax = Number.isFinite(maxValue) ? maxValue : 100;
  const domainMin = Math.min(safeMin, safeMax);
  const domainMax = Math.max(safeMin, safeMax);

  const scaleX = (i) =>
    P.l + (data.length <= 1 ? 0 : (i * innerW) / (data.length - 1));

  const scaleY = (v) => {
    const vv = clamp(v, domainMin, domainMax);
    const t = domainMax === domainMin ? 0 : (vv - domainMin) / (domainMax - domainMin);
    return P.t + (1 - t) * innerH;
  };

  const pts = data.map((d, i) => ({
    x: scaleX(i),
    y: scaleY(d.value),
    label: d.label,
    value: d.value,
  }));

  const path = buildPath(pts);

  const yMin = scaleY(domainMin);
  const yMax = scaleY(domainMax);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full">
      {/* Fondo */}
      <rect x="0" y="0" width={W} height={H} fill="white" />

      {/* Grid horizontal */}
      {[0, 1, 2, 3, 4].map((k) => {
        const y = P.t + (k * innerH) / 4;
        return (
          <line
            key={k}
            x1={P.l}
            y1={y}
            x2={W - P.r}
            y2={y}
            stroke="#e2e8f0"
            strokeDasharray="4 6"
          />
        );
      })}

      {/* Eje Y simple (min/max texto) */}
      <text x={P.l - 10} y={yMax + 4} textAnchor="end" fontSize="11" fill="#94a3b8">
        {domainMax}
      </text>
      <text x={P.l - 10} y={yMin + 4} textAnchor="end" fontSize="11" fill="#94a3b8">
        {domainMin}
      </text>

      {/* Línea principal */}
      <path d={path} fill="none" stroke={lineColor} strokeWidth="3.5" />

      {/* Puntos */}
      {pts.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="5" fill={lineColor} />
          <circle cx={p.x} cy={p.y} r="9" fill={lineColor} opacity="0.12" />
          <title>{`${p.label}: ${p.value}`}</title>
        </g>
      ))}

      {/* Labels X */}
      {pts.map((p, idx) => (
        <text
          key={`x-${idx}`}
          x={p.x}
          y={H - 16}
          textAnchor="middle"
          fontSize="11"
          fill="#94a3b8"
          fontWeight="800"
        >
          {p.label}
        </text>
      ))}
    </svg>
  );
}

export default function AdminComplianceChart({
  title = "Evolución de Cumplimiento",
  minValue = 0,
  maxValue = 100,
  dataMensual,
}) {
  const monthly =
    dataMensual ?? [
      { label: "ENE", value: 72 },
      { label: "FEB", value: 75 },
      { label: "MAR", value: 78 },
      { label: "ABR", value: 80 },
      { label: "MAY", value: 84 },
      { label: "JUN", value: 83 },
      { label: "JUL", value: 86 },
      { label: "AGO", value: 88 },
      { label: "SEP", value: 90 },
      { label: "OCT", value: 92 },
      { label: "NOV", value: 89 },
      { label: "DIC", value: 93 },
    ];

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="text-lg font-extrabold text-slate-900">{title}</div>
        <div className="text-xs font-extrabold text-slate-400 tracking-widest">
          MENSUAL
        </div>
      </div>

      <div className="mt-6 h-72">
        <ChartSVG
          data={monthly}
          minValue={minValue}
          maxValue={maxValue}
          lineColor="#2563eb"
        />
      </div>
    </div>
  );
}