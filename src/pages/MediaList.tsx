import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useGetMovieListQuery, useGetTvListQuery } from "./api";
import { isEnglish } from "../utils/language";

const PAGE_KEY_MOVIES = "justwatchmoviespage";
const PAGE_KEY_TV = "justwatchtvpage";

type Category = "popular" | "top_rated" | "now_playing" | "on_the_air";

const getStoredPage = (key: string): number => {
  const stored = Number(localStorage.getItem(key));
  return Number.isInteger(stored) && stored > 0 ? stored : 1;
};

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

export const MediaListPage = ({ kind }: { kind: "movie" | "tv" }) => {
  const english = isEnglish();
  const pageKey = kind === "movie" ? PAGE_KEY_MOVIES : PAGE_KEY_TV;

  const [page, setPage] = useState<number>(() => getStoredPage(pageKey));
  const [category, setCategory] = useState<Category>("popular");

  const categories: { id: Category; label: string }[] =
    kind === "movie"
      ? [
          { id: "popular", label: english ? "Popular" : "Популярные" },
          { id: "top_rated", label: english ? "Top Rated" : "Лучшие" },
          { id: "now_playing", label: english ? "Now Playing" : "В прокате" },
        ]
      : [
          { id: "popular", label: english ? "Popular" : "Популярные" },
          { id: "top_rated", label: english ? "Top Rated" : "Лучшие" },
          { id: "on_the_air", label: english ? "On Air" : "В эфире" },
        ];

  const movieQuery = useGetMovieListQuery(
    { category: category === "on_the_air" ? "popular" : category, page: page.toString() },
    { skip: kind !== "movie" },
  );
  const tvQuery = useGetTvListQuery(
    { category: category === "now_playing" ? "popular" : category, page: page.toString() },
    { skip: kind !== "tv" },
  );

  const { data, isLoading, isError, isFetching } =
    kind === "movie" ? movieQuery : tvQuery;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page, category]);

  useEffect(() => {
    setPage(1);
  }, [category]);

  const goToPage = (next: number) => {
    const totalPages = data?.total_pages ?? 1;
    if (next < 1 || next > totalPages) return;
    localStorage.setItem(pageKey, String(next));
    setPage(next);
  };

  const totalPages = data?.total_pages ?? 1;
  const canPrev = page > 1;
  const canNext = page < totalPages;
  const results = data?.results ?? [];
  const pageWindow = getPageWindow(page, totalPages);
  const showSkeleton = isLoading || (isFetching && results.length === 0);

  return (
    <div className="flex flex-col items-center gap-6">
      <section className="flex flex-col gap-5 w-full">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3 animate-[fade-in_0.4s_ease-out]">
          <h1 className="text-xl sm:text-2xl text-white font-semibold">
            {kind === "movie"
              ? english
                ? "Movies"
                : "Фильмы"
              : english
                ? "TV Shows"
                : "Сериалы"}
          </h1>
          {data && (
            <span className="text-white/50 text-xs sm:text-sm whitespace-nowrap">
              {english ? "Page" : "Страница"} {String(page)} /{" "}
              {String(totalPages)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.id);
              }}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-full border transition-colors cursor-pointer ${
                category === c.id
                  ? "bg-yellow-400 text-black border-yellow-400"
                  : "bg-white/10 text-white/85 border-transparent hover:bg-yellow-400/20 hover:border-yellow-400 hover:text-yellow-400"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {showSkeleton && (
          <div
            key="skeleton"
            className="grid grid-cols-2 gap-2 xs:grid-cols-3 xs:gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 md:gap-5"
          >
            {Array.from({ length: 10 }, (_, i) => (
              <div
                key={i}
                className="w-full aspect-[2/3] bg-zinc-800/80 rounded animate-pulse"
                style={{ animationDelay: `${String(i * 60)}ms` }}
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center gap-3 py-10 animate-[fade-in_0.4s_ease-out]">
            <p className="text-red-400 text-sm sm:text-base text-center">
              {english
                ? "Failed to load titles."
                : "Не удалось загрузить список."}
            </p>
            <button
              type="button"
              onClick={() => {
                window.location.reload();
              }}
              className="text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded transition"
            >
              {english ? "Retry" : "Повторить"}
            </button>
          </div>
        )}

        {!showSkeleton && !isError && results.length === 0 && (
          <p className="text-zinc-400 py-10 text-center text-sm sm:text-base animate-[fade-in_0.4s_ease-out]">
            {english ? "No titles on this page." : "На этой странице нет тайтлов."}
          </p>
        )}

        {!showSkeleton && !isError && results.length > 0 && (
          <div
            key={`grid-${kind}-${category}-${String(page)}`}
            className="grid grid-cols-2 gap-2 xs:grid-cols-3 xs:gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 md:gap-5"
          >
            {results.map((el, i) => {
              if (!el.poster_path) return null;

              const type = kind === "movie" ? "movies" : "tv";
              const title =
                kind === "movie"
                  ? (el.title ?? el.original_title ?? "Untitled")
                  : (el.name ?? el.original_name ?? "Untitled");
              const rating =
                el.vote_average > 0 ? el.vote_average.toFixed(1) : null;

              return (
                <NavLink
                  key={`${kind}-${String(el.id)}`}
                  to={`/${type}/${String(el.id)}/${encodeURIComponent(title)}`}
                  className="group relative animate-[fade-in-up_0.5s_ease-out_both]"
                  style={{ animationDelay: `${String(i * 40)}ms` }}
                >
                  <img
                    className="w-full aspect-[2/3] object-cover transition duration-300 group-hover:-translate-y-2 group-hover:brightness-75 cursor-pointer select-none rounded-md"
                    src={`https://image.tmdb.org/t/p/w1280/${el.poster_path}`}
                    alt={title}
                    loading="lazy"
                  />
                  {rating !== null && (
                    <span className="absolute top-2 right-2 bg-black/70 text-yellow-400 text-[10px] sm:text-xs font-semibold px-1.5 py-0.5 rounded">
                      ★ {rating}
                    </span>
                  )}
                  <p className="text-white text-xs sm:text-sm mt-1 line-clamp-2 w-full opacity-0 group-hover:opacity-100 transition duration-300">
                    {title}
                  </p>
                </NavLink>
              );
            })}
          </div>
        )}
      </section>

      {totalPages > 1 && (
        <footer className="flex justify-center animate-[fade-in_0.4s_ease-out]">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                goToPage(page - 1);
              }}
              disabled={!canPrev}
              aria-label="Previous page"
              className="text-lg sm:text-xl text-white bg-zinc-800 hover:bg-zinc-700 p-2 px-3 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-zinc-800 cursor-pointer transition"
            >
              ‹
            </button>

            <span className="sm:hidden text-lg text-yellow-400 bg-zinc-800 p-2 px-3 rounded select-none">
              {page}
            </span>

            <div className="hidden sm:flex items-center gap-1 sm:gap-2">
              {pageWindow.map((p, i) =>
                p === -1 ? (
                  <span
                    key={`ellipsis-${String(i)}`}
                    className="text-white/50 px-1 select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      goToPage(p);
                    }}
                    aria-label={`Page ${String(p)}`}
                    aria-current={p === page ? "page" : undefined}
                    className={`min-w-9 text-center p-2 px-3 rounded cursor-pointer transition ${
                      p === page
                        ? "bg-yellow-400 text-black font-semibold"
                        : "bg-zinc-800 text-white hover:bg-zinc-700"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                goToPage(page + 1);
              }}
              disabled={!canNext}
              aria-label="Next page"
              className="text-lg sm:text-xl text-white bg-zinc-800 hover:bg-zinc-700 p-2 px-3 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-zinc-800 cursor-pointer transition"
            >
              ›
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};