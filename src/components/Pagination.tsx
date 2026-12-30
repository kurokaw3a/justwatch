import { useEffect, useRef, useState } from "react";
import { isEnglish } from "../utils/language";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (next: number) => void;
}

const getPageWindow = (current: number, total: number): number[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, -1, total];
  }
  if (current >= total - 3) {
    return [1, -1, total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, -1, current - 1, current, current + 1, -1, total];
};

export const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  const english = isEnglish();
  const [gridOpen, setGridOpen] = useState(false);
  const [speedMode, setSpeedMode] = useState(false);
  const holdTimeout = useRef<number | null>(null);
  const holdInterval = useRef<number | null>(null);
  const speedRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef(page);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  const pageWindow = getPageWindow(page, totalPages);
  const canPrev = page > 1;
  const canNext = page < totalPages;

  const goTo = (next: number) => {
    if (next < 1 || next > totalPages) return;
    onChange(next);
  };

  const stopHold = () => {
    if (holdTimeout.current !== null) {
      window.clearTimeout(holdTimeout.current);
      holdTimeout.current = null;
    }
    if (holdInterval.current !== null) {
      window.clearInterval(holdInterval.current);
      holdInterval.current = null;
    }
    speedRef.current = false;
    setSpeedMode(false);
  };

  const startHold = (dir: 1 | -1) => {
    speedRef.current = false;
    holdTimeout.current = window.setTimeout(() => {
      speedRef.current = true;
      setSpeedMode(true);
      holdInterval.current = window.setInterval(() => {
        const next = Math.max(1, Math.min(totalPages, pageRef.current + dir));
        if (next !== pageRef.current) onChange(next);
      }, 150);
    }, 500);
  };

  useEffect(() => {
    return () => {
      stopHold();
    };
  }, []);

  useEffect(() => {
    if (!gridOpen) return;
    const onDown = (e: MouseEvent) => {
      if (gridRef.current && !gridRef.current.contains(e.target as Node)) {
        setGridOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGridOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [gridOpen]);

  return (
    <footer className="relative flex justify-center animate-[fade-in_0.4s_ease-out]">
      {/* ── Мобилка: компактно + сетка по клику ── */}
      <div className="relative md:hidden">
        {gridOpen && (
          <div
            ref={gridRef}
            className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 max-h-64 overflow-y-auto bg-zinc-900/98 border border-white/10 rounded-2xl p-3 shadow-2xl z-20 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full"
          >
            <div className="text-[10px] uppercase tracking-wider text-white/40 font-semibold mb-2 px-1">
              {english ? "Go to page" : "Перейти к странице"}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    goTo(p);
                    setGridOpen(false);
                  }}
                  className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    p === page
                      ? "bg-yellow-400 text-black"
                      : "bg-white/8 text-white/80 hover:bg-yellow-400/20 hover:text-yellow-400"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              if (!speedRef.current) goTo(page - 1);
            }}
            onMouseDown={() => {
              startHold(-1);
            }}
            onMouseUp={stopHold}
            onMouseLeave={stopHold}
            onTouchStart={() => {
              startHold(-1);
            }}
            onTouchEnd={stopHold}
            disabled={!canPrev}
            aria-label={english ? "Previous page" : "Предыдущая страница"}
            className="text-lg text-white bg-zinc-800 hover:bg-zinc-700 p-2 px-3 rounded disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition select-none"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={() => {
              setGridOpen((v) => !v);
            }}
            aria-label={english ? "Select page" : "Выбрать страницу"}
            aria-expanded={gridOpen}
            className="min-w-9 text-center p-2 px-3 rounded cursor-pointer transition bg-yellow-400 text-black font-semibold hover:bg-yellow-300 select-none"
          >
            {page}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!speedRef.current) goTo(page + 1);
            }}
            onMouseDown={() => {
              startHold(1);
            }}
            onMouseUp={stopHold}
            onMouseLeave={stopHold}
            onTouchStart={() => {
              startHold(1);
            }}
            onTouchEnd={stopHold}
            disabled={!canNext}
            aria-label={english ? "Next page" : "Следующая страница"}
            className="text-lg text-white bg-zinc-800 hover:bg-zinc-700 p-2 px-3 rounded disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition select-none"
          >
            ›
          </button>

          {speedMode && (
            <span className="text-yellow-400 text-xs ml-1 whitespace-nowrap animate-pulse">
              {english ? "fast…" : "быстро…"}
            </span>
          )}
        </div>
      </div>

      {/* ── Десктоп: как нижний ряд со скриншота — цифры + активный жёлтый ── */}
      <div className="hidden md:flex items-center justify-center gap-1.5">
        {pageWindow.map((p, i) =>
          p === -1 ? (
            <span
              key={`ellipsis-${String(i)}`}
              className="text-white/50 text-sm px-1 select-none"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => {
                goTo(p);
              }}
              aria-label={`Page ${String(p)}`}
              aria-current={p === page ? "page" : undefined}
              className={`min-w-9 h-9 flex items-center justify-center rounded-lg text-sm transition cursor-pointer ${
                p === page
                  ? "bg-yellow-400 text-black font-semibold"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              {p}
            </button>
          ),
        )}
      </div>
    </footer>
  );
};
