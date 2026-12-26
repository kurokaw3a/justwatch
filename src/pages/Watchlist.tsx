import { NavLink } from "react-router";
import { useWatchlist } from "../hooks/useWatchlist";
import { removeFromWatchlist } from "../utils/watchlist";
import { isEnglish } from "../utils/language";

const IMG_BASE = "https://image.tmdb.org/t/p";

export const WatchlistPage = () => {
  const english = isEnglish();
  const list = useWatchlist();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-3 animate-[fade-in_0.4s_ease-out]">
        <h1 className="text-xl sm:text-2xl text-white font-semibold">
          {english ? "My List" : "Мой список"}
        </h1>
        {list.length > 0 && (
          <span className="text-white/50 text-xs sm:text-sm">
            {String(list.length)}{" "}
            {english
              ? list.length === 1
                ? "title"
                : "titles"
              : list.length === 1
                ? "тайтл"
                : list.length < 5
                  ? "тайтла"
                  : "тайтлов"}
          </span>
        )}
      </div>

      {list.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16 text-center animate-[fade-in_0.4s_ease-out]">
          <p className="text-white/70 text-sm sm:text-base">
            {english
              ? "Your list is empty."
              : "Ваш список пуст."}
          </p>
          <p className="text-white/40 text-xs sm:text-sm max-w-md">
            {english
              ? "Open any movie or TV show and press «My list» to save it here."
              : "Откройте любой фильм или сериал и нажмите «В список», чтобы сохранить его здесь."}
          </p>
          <NavLink
            to="/"
            className="text-black bg-yellow-400 hover:bg-yellow-300 font-bold text-sm px-5 py-2.5 rounded-xl transition"
          >
            {english ? "Browse trending" : "Смотреть тренды"}
          </NavLink>
        </div>
      )}

      {list.length > 0 && (
        <div
          key={`wl-${String(list.length)}`}
          className="grid grid-cols-2 gap-2 xs:grid-cols-3 xs:gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 md:gap-5"
        >
          {list.map((el, i) => {
            const type = el.kind === "movie" ? "movies" : "tv";
            const rating =
              el.vote_average > 0 ? el.vote_average.toFixed(1) : null;
            return (
              <div
                key={`${el.kind}-${String(el.id)}`}
                className="group relative animate-[fade-in-up_0.5s_ease-out_both]"
                style={{ animationDelay: `${String(i * 40)}ms` }}
              >
                <NavLink
                  to={`/${type}/${String(el.id)}/${encodeURIComponent(el.title)}`}
                  className="block"
                >
                  {el.poster_path !== null ? (
                    <img
                      className="w-full aspect-[2/3] object-cover transition duration-300 group-hover:-translate-y-2 group-hover:brightness-75 cursor-pointer select-none rounded-md"
                      src={`${IMG_BASE}/w1280/${el.poster_path}`}
                      alt={el.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full aspect-[2/3] bg-zinc-800/80 rounded-md flex items-center justify-center text-white/40 text-xs">
                      {english ? "No poster" : "Нет постера"}
                    </div>
                  )}
                </NavLink>
                {rating !== null && (
                  <span className="absolute top-2 right-2 bg-black/70 text-yellow-400 text-[10px] sm:text-xs font-semibold px-1.5 py-0.5 rounded pointer-events-none">
                    ★ {rating}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    removeFromWatchlist(el.id, el.kind);
                  }}
                  aria-label={english ? "Remove from list" : "Убрать из списка"}
                  className="absolute top-2 left-2 w-7 h-7 flex items-center justify-center bg-black/70 hover:bg-red-600 text-white text-xs rounded-full transition-colors cursor-pointer"
                >
                  ✕
                </button>
                <p className="text-white text-xs sm:text-sm mt-1 line-clamp-2 w-full">
                  {el.title}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};