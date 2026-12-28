import { NavLink, useNavigate } from "react-router";
import { isEnglish } from "../utils/language";

export interface Crumb {
  label: string;
  to?: string;
}

export const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  const english = isEnglish();
  const navigate = useNavigate();

  if (items.length === 0) return null;

  const last = items[items.length - 1];
  const parent = items.length > 1 ? items[items.length - 2] : null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      {/* Мобильная версия: назад + текущая страница */}
      <div className="flex items-center gap-2 sm:hidden min-w-0">
        {parent?.to !== undefined ? (
          <button
            type="button"
            onClick={() => {
              void navigate(parent.to ?? "/");
            }}
            className="shrink-0 text-white/80 hover:text-white text-xs transition"
          >
            ← {parent.label}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              void navigate("/");
            }}
            className="shrink-0 text-white/80 hover:text-white text-xs transition"
          >
            ← {english ? "Home" : "Главная"}
          </button>
        )}
        <span className="text-white/30 text-xs">/</span>
        <span className="text-white/60 text-xs truncate">{last.label}</span>
      </div>

      {/* Десктоп: полная цепочка */}
      <div className="hidden sm:flex flex-wrap items-center gap-1.5 text-sm text-white/60 min-w-0">
        {items.map((item, i) => (
          <span
            key={`${item.label}-${String(i)}`}
            className="flex items-center gap-1.5 min-w-0"
          >
            {i > 0 && <span className="text-white/30">/</span>}
            {item.to !== undefined && i < items.length - 1 ? (
              <NavLink
                to={item.to}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </NavLink>
            ) : (
              <span className="text-white/90 truncate max-w-[16rem]">
                {item.label}
              </span>
            )}
          </span>
        ))}
      </div>
    </nav>
  );
};