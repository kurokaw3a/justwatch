import { NavLink } from "react-router";

export interface Crumb {
  label: string;
  to?: string;
}

export const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/60"
    >
      {items.map((item, i) => (
        <span key={`${item.label}-${String(i)}`} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-white/30">/</span>}
          {item.to !== undefined ? (
            <NavLink
              to={item.to}
              className="hover:text-white transition-colors"
            >
              {item.label}
            </NavLink>
          ) : (
            <span className="text-white/90">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
};