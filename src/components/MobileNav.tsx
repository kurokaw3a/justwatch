import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { isEnglish } from "../utils/language";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

export const MobileNav = () => {
  const english = isEnglish();
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const items: NavItem[] = [
    {
      to: "/",
      label: english ? "Home" : "Главная",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      to: "/movies",
      label: english ? "Movies" : "Фильмы",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="2.18" />
          <line x1="7" y1="2" x2="7" y2="22" />
          <line x1="17" y1="2" x2="17" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="2" y1="7" x2="7" y2="7" />
          <line x1="2" y1="17" x2="7" y2="17" />
          <line x1="17" y1="17" x2="22" y2="17" />
          <line x1="17" y1="7" x2="22" y2="7" />
        </svg>
      ),
    },
    {
      to: "/tv",
      label: english ? "TV" : "Сериалы",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="7" width="20" height="15" rx="2" />
          <polyline points="17 2 12 7 7 2" />
        </svg>
      ),
    },
    {
      to: "/genres",
      label: english ? "Genres" : "Жанры",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      ),
    },
    {
      to: "/watchlist",
      label: english ? "My List" : "Список",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
  ];

  const isActive = (to: string): boolean => {
    if (to === "/") return location.pathname === "/";
    return location.pathname.startsWith(to);
  };

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const nav = navRef.current;
      if (!nav) return;
      const activeIndex = items.findIndex((item) => isActive(item.to));
      if (activeIndex === -1) return;
      const el = itemRefs.current[activeIndex];
      if (!el) return;
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      setIndicator({
        left: elRect.left - navRect.left,
        width: elRect.width,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => {
      window.removeEventListener("resize", updateIndicator);
    };
  }, [location.pathname, english]);

  return (
    <div className="fixed bottom-3 left-3 right-3 z-30 md:hidden">
      <nav
        ref={navRef}
        className="relative h-15 bg-zinc-900/95 border border-white/10 rounded-full flex items-stretch p-1.5 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
      >
        {/* Плавающий индикатор */}
        <div
          className="absolute top-1.5 bottom-1.5 rounded-full bg-yellow-400/15 transition-all duration-300 ease-out pointer-events-none"
          style={{
            left: `${String(indicator.left)}px`,
            width: `${String(indicator.width)}px`,
          }}
        />

        {items.map((item, i) => (
          <NavLink
            key={item.to}
            to={item.to}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            end={item.to === "/"}
            className={`relative z-1 flex-1 flex flex-col items-center justify-center gap-0.5 rounded-full text-[9px] font-semibold transition-colors cursor-pointer ${
              isActive(item.to)
                ? "text-yellow-400"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            <span className="w-5.5 h-5.5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};