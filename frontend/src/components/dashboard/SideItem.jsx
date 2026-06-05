import { NavLink } from "react-router-dom";

export default function SideItem({ to, label, icon, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 px-4 py-3 rounded-2xl transition",
          isActive
            ? "bg-blue-50 text-blue-700 font-semibold border border-blue-100"
            : "text-slate-600 hover:bg-slate-50",
        ].join(" ")
      }
    >
      <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 grid place-items-center text-lg">
        {icon}
      </div>
      <span className="text-sm">{label}</span>
    </NavLink>
  );
}