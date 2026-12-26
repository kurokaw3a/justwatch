import { useRef, type MouseEvent } from "react";
import { NavLink } from "react-router";
import { useContinueWatching } from "../hooks/usecontinueWatching";
import { removeContinueItem } from "../utils/continueWatching";
import { isEnglish } from "../utils/language";

const IMG_BASE = "https://image.tmdb.org/t/p";

export const ContinueWatchingRow = () => {
  const english = isEnglish();
  const items = useContinueWatching();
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
    <section className="flex flex-col gap-3 sm:gap-4 w-full animate-[fade-in-up_0.5s_ease-out_both]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl text-white font-semibold [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
          {english ? "Continue watching" : "Продолжить просмотр"}
        </h2>
        {showControls && (
          <span className="text-white/60 text-[10px] sm:text-xs">
            {english ? "drag or scroll →" : "тяните или скролльте →"}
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
            const isTv = el.kind === "tv";
            const type = isTv ? "tv" : "movies";
            const to =
              isTv && el.season !== undefined && el.episode !== undefined
                ? `/tv/${String(el.id)}/season/${String(el.season)}`
                : `/${type}/${String(el.id)}/${encodeURIComponent(el.title)}`;
            const subtitle =
              isTv && el.season !== undefined && el.episode !== undefined
                ? `S${String(el.season)} · E${String(el.episode)}`
                : english
                  ? "Movie"
                  : "Фильм";

            return (
              <div
                key={`${el.kind}-${String(el.id)}`}
                className="snap-start shrink-0 w-36 sm:w-44 md:w-48 group relative animate-[fade-in-up_0.4s_ease-out_both]"
                style={{ animationDelay: `${String(i * 40)}ms` }}
              >
                <NavLink to={to} className="block">
                  <div className="aspect-[2/3] bg-black/40 rounded-xl overflow-hidden border border-white/10 group-hover:border-yellow-400/60 transition-colors duration-300">
                    {el.poster_path !== null ? (
                      <img
                        src={`${IMG_BASE}/w500/${el.poster_path}`}
                        alt={el.title}
                        className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                        loading="lazy"
                        draggable={false}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                        {english ? "No poster" : "Нет постера"}
                      </div>
                    )}
                  </div>
                </NavLink>
                <button
                  type="button"
                  onClick={() => {
                    removeContinueItem(el.id, el.kind);
                  }}
                  aria-label={english ? "Remove" : "Убрать"}
                  className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-black/70 hover:bg-red-600 text-white text-xs rounded-full transition-colors cursor-pointer"
                >
                  ✕
                </button>
                <p className="text-white text-xs sm:text-sm mt-1.5 line-clamp-1 font-medium">
                  {el.title}
                </p>
                <p className="text-white/60 text-[10px] sm:text-xs">
                  {subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};