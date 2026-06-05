export default function Panel({ title, icon, right, children, className = "" }) {
  return (
    <div className={`rounded-3xl bg-white border border-slate-200 p-6 shadow-sm ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <span className="text-slate-400">{icon}</span>}
          <div className="text-sm font-extrabold text-slate-900">{title}</div>
        </div>
        {right ? <div>{right}</div> : null}
      </div>

      <div className="mt-5">{children}</div>
    </div>
  );
}