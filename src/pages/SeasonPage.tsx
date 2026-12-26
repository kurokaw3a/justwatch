import { useRef, useState } from "react";
import { NavLink, useParams } from "react-router";
import { useGetSeasonDetailsQuery } from "./api";
import { WatchPlayer } from "../components/WatchPlayer";
import { isEnglish } from "../utils/language";

const IMG_BASE = "https://image.tmdb.org/t/p";

const formatDate = (date: string | null): string => {
  if (date === null || date === "") return "—";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatRuntime = (minutes: number | null): string => {
  if (minutes === null || minutes <= 0) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${String(h)}h ${String(m)}m` : `${String(m)}m`;
};

export const SeasonPage = () => {
  const { id, seasonNumber } = useParams();
  const tvId = id ?? "";
  const season = seasonNumber ?? "1";
  const english = isEnglish();

  const [activeEpisode, setActiveEpisode] = useState<number>(1);
  const playerRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError } = useGetSeasonDetailsQuery({
    tvId,
    seasonNumber: season,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 animate-[fade-in_0.3s_ease-out]">
        <div className="h-5 w-24 bg-zinc-800/80 rounded animate-pulse" />
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          <div className="w-40 sm:w-56 aspect-[2/3] bg-zinc-800/80 rounded-xl animate-pulse shrink-0" />
          <div className="flex flex-col gap-4 flex-1">
            <div className="h-10 w-2/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-24 w-full bg-zinc-800/80 rounded animate-pulse" />
          </div>
        </div>
        <div className="aspect-video w-full bg-zinc-800/80 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <p className="text-red-400 text-sm sm:text-base text-center">
          {english
            ? "Failed to load season details."
            : "Не удалось загрузить сезон."}
        </p>
        <NavLink
          to={`/tv/${tvId}`}
          className="text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded transition"
        >
          ← {english ? "Back to show" : "К сериалу"}
        </NavLink>
      </div>
    );
  }

  const episodes = data.episodes;
  const poster = data.poster_path;
  const rating = data.vote_average > 0 ? data.vote_average.toFixed(1) : null;

  const selectEpisode = (episodeNumber: number) => {
    setActiveEpisode(episodeNumber);
    playerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative">
      <div className="relative z-1 pt-2 md:pt-5 flex flex-col gap-6 md:gap-8">
        <NavLink
          to={`/tv/${tvId}`}
          className="inline-block text-white/90 hover:text-white transition text-sm sm:text-base [text-shadow:0_1px_6px_rgba(0,0,0,0.7)] animate-[fade-in-up_0.4s_ease-out_both]"
        >
          ← {english ? "Back to show" : "К сериалу"}
        </NavLink>

        <div
          className="flex flex-col md:flex-row gap-6 md:gap-8 animate-[fade-in-up_0.5s_ease-out_both]"
          style={{ animationDelay: "0.05s" }}
        >
          {poster && (
            <img
              src={`${IMG_BASE}/w500/${poster}`}
              alt={data.name}
              className="w-40 sm:w-56 md:w-72 h-max rounded-xl shrink-0"
            />
          )}

          <div className="text-white flex flex-col gap-4 max-w-3xl min-w-0">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight break-words [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
                {data.name}
              </h1>
              <p className="text-white/70 text-xs sm:text-sm mt-2 [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                {english ? "Season" : "Сезон"} {String(data.season_number)} ·{" "}
                {String(episodes.length)}{" "}
                {english
                  ? episodes.length === 1
                    ? "episode"
                    : "episodes"
                  : episodes.length === 1
                    ? "эпизод"
                    : episodes.length < 5
                      ? "эпизода"
                      : "эпизодов"}{" "}
                · {formatDate(data.air_date)}
              </p>
            </div>

            {rating !== null && (
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                <span className="bg-yellow-400 text-black font-semibold px-2 py-1 rounded [text-shadow:none]">
                  ★ {rating}
                </span>
              </div>
            )}

            <p className="text-sm sm:text-base md:text-lg leading-relaxed text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
              {data.overview !== ""
                ? data.overview
                : english
                  ? "No overview available."
                  : "Описание отсутствует."}
            </p>
          </div>
        </div>

        {episodes.length > 0 && (
          <div
            ref={playerRef}
            className="animate-[fade-in-up_0.5s_ease-out_both] scroll-mt-4"
            style={{ animationDelay: "0.15s" }}
          >
            <WatchPlayer
              tmdbId={tvId}
              season={season}
              episode={String(activeEpisode)}
              title={data.name}
              posterPath={data.poster_path}
              voteAverage={data.vote_average}
              kind="tv"
            />
          </div>
        )}

        {episodes.length > 0 && (
          <div
            className="flex flex-col gap-4 animate-[fade-in-up_0.5s_ease-out_both]"
            style={{ animationDelay: "0.25s" }}
          >
            <h2 className="text-lg sm:text-xl text-white font-semibold [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
              {english ? "Episodes" : "Эпизоды"}
            </h2>

            <div className="flex flex-col gap-3">
              {episodes.map((ep, i) => {
                const isActive = activeEpisode === ep.episode_number;
                return (
                  <div
                    key={ep.id}
                    onClick={() => {
                      selectEpisode(ep.episode_number);
                    }}
                    className={`flex flex-col sm:flex-row gap-4 bg-black/50 rounded-xl overflow-hidden border transition-[border-color] duration-300 cursor-pointer animate-[fade-in-up_0.4s_ease-out_both] ${
                      isActive
                        ? "border-yellow-400"
                        : "border-white/10 hover:border-white/30"
                    }`}
                    style={{ animationDelay: `${String(i * 30)}ms` }}
                  >
                    <div className="sm:w-56 md:w-64 shrink-0 aspect-video bg-black/40 relative">
                      {ep.still_path !== null ? (
                        <img
                          src={`${IMG_BASE}/w500/${ep.still_path}`}
                          alt={ep.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/40 text-xs sm:text-sm">
                          {english ? "No image" : "Нет изображения"}
                        </div>
                      )}
                      {isActive && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <span className="bg-yellow-400 text-black text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full">
                            {english ? "Now playing" : "Сейчас играет"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3 sm:p-4 flex flex-col gap-2 text-white flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-xs sm:text-sm font-mono shrink-0 ${
                            isActive ? "text-yellow-400" : "text-white/50"
                          }`}
                        >
                          E{String(ep.episode_number).padStart(2, "0")}
                        </span>
                        <h3 className="font-semibold text-sm sm:text-base leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.7)] min-w-0 break-words">
                          {ep.name}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs text-white/60">
                        <span>{formatDate(ep.air_date)}</span>
                        {ep.runtime !== null && ep.runtime > 0 && (
                          <>
                            <span>•</span>
                            <span>{formatRuntime(ep.runtime)}</span>
                          </>
                        )}
                        {ep.vote_average > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-yellow-400 font-semibold">
                              ★ {ep.vote_average.toFixed(1)}
                            </span>
                          </>
                        )}
                      </div>

                      {ep.overview !== "" && (
                        <p className="text-white/80 text-xs sm:text-sm leading-relaxed line-clamp-3">
                          {ep.overview}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {episodes.length === 0 && (
          <p className="text-zinc-400 py-10 text-center text-sm sm:text-base animate-[fade-in_0.4s_ease-out]">
            {english
              ? "No episodes available for this season."
              : "Для этого сезона нет эпизодов."}
          </p>
        )}
      </div>
    </div>
  );
};
