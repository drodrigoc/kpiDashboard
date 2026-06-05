// components/dashboard/forms/SectionHeader.jsx

export default function SectionHeader({ title, icon, subtitle }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2">
        <span className="text-xl">{icon}</span>

        <h2 className="text-lg font-black text-slate-900">
          {title}
        </h2>
      </div>

      {subtitle && (
        <div className="mt-1 text-sm text-slate-500">
          {subtitle}
        </div>
      )}
    </div>
  );
}