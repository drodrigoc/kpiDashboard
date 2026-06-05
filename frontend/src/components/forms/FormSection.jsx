// components/dashboard/forms/FormSection.jsx

export default function FormSection({
  title,
  icon,
  subtitle,
  children,
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6">
      <div className="mb-4">

        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>

          <h2 className="text-lg font-black text-slate-900">
            {title}
          </h2>
        </div>

        {subtitle && (
          <div className="text-sm text-slate-500 mt-1">
            {subtitle}
          </div>
        )}

      </div>

      {children}
    </div>
  );
}