import { useRef, type MouseEvent } from "react";
import { NavLink } from "react-router";
import { isEnglish } from "../utils/language";

const IMG_BASE = "https://image.tmdb.org/t/p";

export interface RecommendationItem {
  id: number;
  kind: "movie" | "tv";
  title: string;
  poster_path: string | null;
  vote_average: number;
}

export const Recommendations = ({
  items,
  title,
}: {
  items: RecommendationItem[];
  title: string;
}) => {
  const english = isEnglish();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    rafId: number | null;
    dragging: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, rafId: null, dragging: false });

  if (items.length === 0) return null;

  const showControls = items.length > 4;

  const onMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragState.current.isDown = true;
    dragState.current.dragging = false;
    dragState.current.startX = e.pageX - el.offsetLeft;
    dragState.current.scrollLeft = el.scrollLeft;
  };

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragState.current.isDown) return;

    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;

    if (Math.abs(walk) <= 2) return;

    if (!dragState.current.dragging) {
      dragState.current.dragging = true;
      el.classList.add("dragging");
      el.style.cursor = "grabbing";
      el.style.userSelect = "none";
      el.style.scrollSnapType = "none";
    }

    e.preventDefault();
    const next = dragState.current.scrollLeft - walk;
    if (dragState.current.rafId !== null) {
      cancelAnimationFrame(dragState.current.rafId);
    }
    dragState.current.rafId = requestAnimationFrame(() => {
      el.scrollLeft = next;
      dragState.current.rafId = null;
    });
  };

  const endDrag = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (dragState.current.rafId !== null) {
      cancelAnimationFrame(dragState.current.rafId);
      dragState.current.rafId = null;
    }
    dragState.current.isDown = false;
    dragState.current.dragging = false;
    el.style.cursor = "";
    el.style.userSelect = "";
    el.style.scrollSnapType = "";
    el.classList.remove("dragging");
  };

  const scrollBy = (dir: 1 | -1) => {
    scrollRef.current?.scrollBy({ left: dir * 200, behavior: "smooth" });
  };

  return (
    <div className="mt-8 md:mt-10">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-lg sm:text-xl text-white font-semibold [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
          {title}
        </h2>
        {showControls && (
          <span className="text-white/60 text-[10px] sm:text-xs [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
            {String(items.length)}{" "}
            {english ? "total · drag or scroll →" : "всего · тяните или скролльте →"}
          </span>
        )}
      </div>

      <div className="relative">
        {showControls && (
          <>
            <button
              type="button"
              onClick={() => {
                scrollBy(-1);
              }}
              aria-label={english ? "Scroll left" : "Прокрутить влево"}
              className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-2 w-9 h-9 items-center justify-center bg-black/60 hover:bg-black/80 text-white text-xl rounded-full transition"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => {
                scrollBy(1);
              }}
              aria-label={english ? "Scroll right" : "Прокрутить вправо"}
              className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-2 w-9 h-9 items-center justify-center bg-black/60 hover:bg-black/80 text-white text-xl rounded-full transition"
            >
              ›
            </button>
          </>
        )}

        <div
          ref={scrollRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          onDragStart={(e) => {
            e.preventDefault();
          }}
          className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-2 cursor-grab active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden no-select"
        >
          {items.map((el, i) => {
            const type = el.kind === "movie" ? "movies" : "tv";
            const rating =
              el.vote_average > 0 ? el.vote_average.toFixed(1) : null;
            return (
              <NavLink
                key={`${el.kind}-${String(el.id)}`}
                to={`/${type}/${String(el.id)}/${encodeURIComponent(el.title)}`}
                className="snap-start shrink-0 w-36 sm:w-44 md:w-48 group animate-[fade-in-up_0.4s_ease-out_both]"
                style={{ animationDelay: `${String(0.3 + i * 0.04)}s` }}
              >
                <div className="relative aspect-[2/3] bg-black/40 rounded-xl overflow-hidden border border-white/10 group-hover:border-white/30 transition-colors duration-300">
                  {el.poster_path !== null ? (
                    <img
                      src={`${IMG_BASE}/w500/${el.poster_path}`}
                      alt={el.title}
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                      draggable={false}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/40 text-xs sm:text-sm">
                      {english ? "No poster" : "Нет постера"}
                    </div>
                  )}
                  {rating !== null && (
                    <span className="absolute top-2 right-2 bg-black/70 text-yellow-400 text-[10px] sm:text-xs font-semibold px-1.5 py-0.5 rounded">
                      ★ {rating}
                    </span>
                  )}
                </div>
                <h3 className="text-white text-xs sm:text-sm mt-1.5 line-clamp-2 font-medium [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
                  {el.title}
                </h3>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
};