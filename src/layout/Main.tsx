import { Suspense, useEffect, useRef, useState, type ChangeEvent } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import search_icon from "../assets/search.svg";
import { useGetSearchMovieQuery, useGetSearchTvQuery } from "../pages/api";
import { ScrollToTop } from "../components/ScrollToTop";
import { MobileNav } from "../components/MobileNav";

const LANG_KEY = "justwatchlanguage";
const PageFallback = () => (
  <div className="flex flex-col items-center justify-center gap-3 py-20">
    <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
    <span className="text-white/60 text-sm">Loading…</span>
  </div>
);

export const MainLayout = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  const [language, setLanguage] = useState<string>(
    () => localStorage.getItem(LANG_KEY) ?? "en",
  );
  const [inputValue, setInputValue] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const languageHandler = (e: ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    setLanguage(next);
    localStorage.setItem(LANG_KEY, next);
    window.location.reload();
  };
  const toggleLanguage = () => {
    const next = language === "en" ? "ru" : "en";
    setLanguage(next);
    localStorage.setItem(LANG_KEY, next);
    window.location.reload();
  };

  const paths = [
    { label: language === "en" ? "Movies" : "Фильмы", to: "/movies" },
    { label: language === "en" ? "Tv" : "Сериалы", to: "/tv" },
    { label: language === "en" ? "Genres" : "Жанры", to: "/genres" },
    { label: language === "en" ? "My List" : "Мой список", to: "/watchlist" },
  ];

  useEffect(() => {
    const t = setTimeout(() => {
      setKeyword(inputValue);
    }, 500);
    return () => {
      clearTimeout(t);
    };
  }, [inputValue]);

  const { data: movieResult, isFetching: movieFetching } =
    useGetSearchMovieQuery(keyword);
  const { data: tvResult, isFetching: tvFetching } =
    useGetSearchTvQuery(keyword);

  const isSearching = keyword !== "" && (movieFetching || tvFetching);

  const results = [
    ...(movieResult?.results ?? []),
    ...(tvResult?.results ?? []),
  ].sort((a, b) => b.vote_average - a.vote_average);

  const hasQuery = keyword !== "";

  const goToMedia = () => {
    setInputValue("");
    setKeyword("");
    setIsSearchOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInputValue("");
        setKeyword("");
        setIsSearchOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  return (
    <div style={{ isolation: "isolate" }}>
      <header className="bg-linear-to-b from-[#00000050] to-transparent flex items-center h-16 md:h-22 px-4 sm:px-6 md:px-20">
        <div className="container w-full">
          <div className="flex items-center justify-between gap-3 md:gap-10">
            {/* Логотип: на мобилке — буква J, на десктопе — полное имя */}
            <NavLink
              to="/"
              aria-label="Justwatch home"
              className="shrink-0 flex items-center justify-center w-8 h-8 md:w-auto md:h-auto bg-yellow-400 md:bg-transparent text-black md:text-yellow-400 font-bold text-lg md:text-xl rounded-lg md:rounded-none"
            >
              <span className="md:hidden">J</span>
              <span className="hidden md:inline">Justwatch</span>
            </NavLink>

            <nav className="hidden md:flex gap-6 lg:gap-10 text-white font-semibold shrink-0">
              {paths.map(({ label, to }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    isActive
                      ? "text-[#ffffff90]"
                      : "transition duration-200 hover:text-[#ffffff90]"
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            <div ref={searchRef} className="relative flex-1 md:flex-none">
              <div className="flex items-center">
                <img
                  src={search_icon}
                  alt=""
                  aria-hidden="true"
                  className="w-6 sm:w-7 absolute left-0 pl-2 pointer-events-none"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => {
                    if (inputValue !== "") setIsSearchOpen(true);
                  }}
                  placeholder={
                    language === "en"
                      ? "Search movies, tv and more"
                      : "Найти фильмы, сериалы"
                  }
                  className="w-full md:w-80 border border-[#ffffff50] focus:border-yellow-400 rounded text-white text-sm sm:text-base outline-none p-1 pl-8 pr-3 transition-colors"
                />
              </div>

              {hasQuery && isSearchOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 z-20 w-full sm:w-105 sm:left-auto sm:right-0 bg-zinc-900/95 backdrop-blur-md rounded-xl shadow-2xl border border-white/10 overflow-hidden">
                  {isSearching && results.length === 0 && (
                    <div className="flex flex-col gap-2 p-3">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="flex gap-3 items-center">
                          <div className="w-16 h-24 sm:w-22 sm:h-30 bg-zinc-800/80 rounded animate-pulse shrink-0" />
                          <div className="flex-1 flex flex-col gap-1">
                            <div className="h-3 w-3/4 bg-zinc-800/80 rounded animate-pulse" />
                            <div className="h-3 w-1/3 bg-zinc-800/80 rounded animate-pulse" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isSearching && results.length === 0 && (
                    <div className="flex flex-col items-center gap-1 p-6 text-center">
                      <span className="text-white/60 text-sm">
                        {language === "en"
                          ? "Nothing found"
                          : "Ничего не найдено"}
                      </span>
                      <span className="text-white/40 text-xs">
                        {language === "en"
                          ? "Try a different query"
                          : "Попробуйте другой запрос"}
                      </span>
                    </div>
                  )}

                  {results.length > 0 && (
                    <div className="max-h-120 overflow-y-auto [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full">
                      {results.map((el, i) => {
                        if (!el.poster_path) return null;
                        const isTv = el.name !== undefined;
                        const type = isTv ? "tv" : "movies";
                        const title = el.name ?? el.title ?? "Untitled";
                        const rating =
                          el.vote_average > 0
                            ? el.vote_average.toFixed(1)
                            : null;
                        const yearSource = isTv
                          ? el.first_air_date
                          : el.release_date;
                        const year =
                          yearSource !== undefined && yearSource !== ""
                            ? yearSource.slice(0, 4)
                            : null;
                        return (
                          <div key={`${type}-${String(el.id)}`}>
                            {i > 0 && (
                              <div className="h-px bg-white/6 mx-3.5" />
                            )}
                            <NavLink
                              onClick={goToMedia}
                              to={`/${type}/${String(el.id)}/${encodeURIComponent(title)}`}
                              className="flex gap-3 sm:gap-4 p-3 pl-3.5 pr-3.5 transition-all duration-250 border-l-[3px] border-l-transparent hover:bg-yellow-400/8 hover:border-l-yellow-400 group"
                            >
                              <img
                                className="w-16 h-24 sm:w-22 sm:h-30 object-cover rounded-md shrink-0 transition-transform duration-250 group-hover:scale-105"
                                src={`https://image.tmdb.org/t/p/w200/${el.poster_path}`}
                                alt={title}
                                loading="lazy"
                                draggable={false}
                              />
                              <div className="flex flex-col justify-center gap-1.5 min-w-0 flex-1">
                                <h3 className="text-white text-sm sm:text-base font-semibold truncate group-hover:text-yellow-400 transition-colors">
                                  {title}
                                </h3>
                                <div className="flex items-center gap-2 text-xs text-white/55 flex-wrap">
                                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/55">
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full inline-block ${
                                        isTv
                                          ? "bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.6)]"
                                          : "bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.6)]"
                                      }`}
                                    />
                                    {isTv
                                      ? language === "en"
                                        ? "TV"
                                        : "Сериал"
                                      : language === "en"
                                        ? "Movie"
                                        : "Фильм"}
                                  </span>
                                  {year !== null && (
                                    <>
                                      <span>•</span>
                                      <span>{year}</span>
                                    </>
                                  )}
                                  {rating !== null && (
                                    <>
                                      <span>•</span>
                                      <span className="text-yellow-400 font-semibold">
                                        ★ {rating}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </NavLink>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language"
              className="md:hidden shrink-0 w-9 h-9 flex items-center justify-center text-xs font-bold text-yellow-400 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors cursor-pointer"
            >
              {language === "en" ? "EN" : "RU"}
            </button>
            <div className="hidden md:block shrink-0">
              <select
                value={language}
                onChange={languageHandler}
                aria-label="Language"
                className="text-white text-sm sm:text-base cursor-pointer bg-transparent outline-none"
              >
                <option value="ru" className="text-black">
                  RU
                </option>
                <option value="en" className="text-black">
                  EN
                </option>
              </select>
            </div>
          </div>
        </div>
      </header>
      <main className="p-4 pb-20 sm:p-5 md:pl-20 md:pr-20 md:pb-5">
        <div className="container">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <ScrollToTop />
      <MobileNav />
    </div>
  );
};
