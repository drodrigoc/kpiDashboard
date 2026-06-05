export default function StatTile({ value, label, tone = "blue" }) {
  const box =
    tone === "green"
      ? "bg-emerald-50 border-emerald-100 text-emerald-700"
      : "bg-blue-50 border-blue-100 text-blue-700";

  return (
    <div className={`rounded-2xl border ${box} px-4 py-3`}>
      <div className="text-xl font-extrabold">{value}</div>
      <div className="text-[10px] font-extrabold tracking-widest uppercase opacity-80">
        {label}
      </div>
    </div>
  );
}