import { useRef, type MouseEvent } from "react";
import { NavLink, useParams } from "react-router";
import {
  useGetMovieByIdQuery,
  useGetTvRecommendationsQuery,
  useGetMovieRecommendationsQuery,
  useGetMovieVideosQuery,
  useGetTvByIdQuery,
  useGetTvVideosQuery,
} from "./api";
import type { MovieDetails, TvDetails } from "./types";
import { isEnglish } from "../utils/language";
import { WatchPlayer } from "../components/WatchPlayer";
import { WatchlistButton } from "../components/WatchlistButton";
import { Recommendations } from "../components/Recommendations";
import type { RecommendationItem } from "../components/Recommendations";
import { useGetMovieCreditsQuery, useGetTvCreditsQuery } from "./api";
import { CastList } from "../components/CastList";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { ShareButton } from "../components/ShareButton";

const IMG_BASE = "https://image.tmdb.org/t/p";

const formatRuntime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${String(h)}h ${String(m)}m` : `${String(m)}m`;
};

const formatMoney = (amount: number): string =>
  amount > 0
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(amount)
    : "—";

const formatDate = (date: string | null): string =>
  date !== null && date !== "" ? date.slice(0, 4) : "—";

const isTvDetails = (d: MovieDetails | TvDetails): d is TvDetails =>
  "first_air_date" in d;

export const OverviewPage = ({ tv }: { tv?: boolean }) => {
  const { id } = useParams();
  const mediaId = id ?? "";
  const english = isEnglish();

  const scrollRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    rafId: number | null;
    dragging: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, rafId: null, dragging: false });

  const { data: movie, isLoading: movieLoading } = useGetMovieByIdQuery(
    mediaId,
    { skip: Boolean(tv) },
  );
  const { data: show, isLoading: showLoading } = useGetTvByIdQuery(mediaId, {
    skip: !tv,
  });
  const { data: movieVideos } = useGetMovieVideosQuery(mediaId, {
    skip: Boolean(tv),
  });
  const { data: showVideos } = useGetTvVideosQuery(mediaId, {
    skip: !tv,
  });
  const { data: movieRecs } = useGetMovieRecommendationsQuery(mediaId, {
    skip: Boolean(tv),
  });
  const { data: tvRecs } = useGetTvRecommendationsQuery(mediaId, {
    skip: !tv,
  });
  const { data: movieCredits } = useGetMovieCreditsQuery(mediaId, {
    skip: Boolean(tv),
  });
  const { data: tvCredits } = useGetTvCreditsQuery(mediaId, {
    skip: !tv,
  });

  const credits = tv ? tvCredits : movieCredits;
  const cast = credits?.cast ?? [];

  const recData = tv ? tvRecs : movieRecs;
  const recommendations: RecommendationItem[] = (recData?.results ?? [])
    .filter((r) => r.poster_path !== null)
    .slice(0, 20)
    .map((r) => {
      const rKind: "movie" | "tv" =
        r.media_type === "tv" ? "tv" : tv ? "tv" : "movie";
      const rTitle =
        rKind === "movie"
          ? (r.title ?? r.original_title ?? "Untitled")
          : (r.name ?? r.original_name ?? "Untitled");
      return {
        id: r.id,
        kind: rKind,
        title: rTitle,
        poster_path: r.poster_path,
        vote_average: r.vote_average,
      };
    });

  const data: MovieDetails | TvDetails | undefined = tv ? show : movie;
  const videos = tv ? showVideos : movieVideos;
  const isLoading = tv ? showLoading : movieLoading;
  const titlePreview = data ? (isTvDetails(data) ? data.name : data.title) : "";
  useDocumentTitle(titlePreview);
  if (isLoading) {
    return (
      <div
        key={`skeleton-${mediaId}`}
        className="flex flex-col gap-6 animate-[fade-in_0.3s_ease-out]"
      >
        <div className="h-5 w-24 bg-zinc-800/80 rounded animate-pulse" />
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          <div className="w-40 sm:w-56 md:w-72 aspect-[2/3] bg-zinc-800/80 rounded-xl animate-pulse shrink-0" />
          <div className="flex flex-col gap-4 flex-1 max-w-3xl">
            <div className="h-10 sm:h-12 w-2/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-24 w-full bg-zinc-800/80 rounded animate-pulse" />
            <div className="flex gap-2">
              <div className="h-8 w-20 bg-zinc-800/80 rounded-full animate-pulse" />
              <div className="h-8 w-20 bg-zinc-800/80 rounded-full animate-pulse" />
              <div className="h-8 w-20 bg-zinc-800/80 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-3 w-20 bg-zinc-800/80 rounded animate-pulse" />
              <div className="h-4 w-32 bg-zinc-800/80 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const isTv = isTvDetails(data);
  const title = isTv ? data.name : data.title;
  const originalTitle = isTv ? data.original_name : data.original_title;
  const date = isTv ? data.first_air_date : data.release_date;
  const year = date !== "" ? date.slice(0, 4) : "—";
  const runtime = isTv ? (data.episode_run_time[0] ?? null) : data.runtime;
  const backdrop = data.backdrop_path;
  const poster = data.poster_path;
  const trailer = videos?.results.find((v) => v.type === "Trailer");
  const genres = data.genres;
  const seasons = isTv ? data.seasons : [];
  const showSeasonControls = seasons.length > 4;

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
    <div className="relative">
      {backdrop && (
        <>
          <div
            style={{
              backgroundImage: `url('${IMG_BASE}/w1920_and_h1080_multi_faces/${backdrop}')`,
            }}
            className="fixed inset-0 -z-1 bg-cover bg-center animate-[fade-in_0.6s_ease-out]"
          />
          <div className="fixed inset-0 -z-1 bg-black/35 animate-[fade-in_0.6s_ease-out]" />
        </>
      )}

      <div key={`content-${mediaId}`} className="relative z-1 pt-2 md:pt-5">
        <Breadcrumbs
          items={[
            { label: english ? "Home" : "Главная", to: "/" },
            {
              label: tv
                ? english
                  ? "TV"
                  : "Сериалы"
                : english
                  ? "Movies"
                  : "Фильмы",
              to: tv ? "/tv" : "/movies",
            },
            { label: title },
          ]}
        />

        <div
          className="flex flex-col md:flex-row gap-6 md:gap-8 animate-[fade-in-up_0.5s_ease-out_both]"
          style={{ animationDelay: "0.05s" }}
        >
          {poster && (
            <img
              src={`${IMG_BASE}/w500/${poster}`}
              alt={title}
              className="w-40 sm:w-56 md:w-72 h-max rounded-xl shrink-0"
            />
          )}

          <div className="text-white flex flex-col gap-4 max-w-3xl min-w-0">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-semibold leading-tight break-words [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
                {title}
              </h1>
              {originalTitle !== "" && originalTitle !== title && (
                <p className="text-white/80 italic mt-1 text-sm sm:text-base [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                  {originalTitle}
                </p>
              )}
            </div>

            {data.tagline && (
              <p className="text-cyan-300 italic text-base sm:text-lg [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                {data.tagline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
              <span className="bg-yellow-400 text-black font-semibold px-2 py-1 rounded [text-shadow:none]">
                ★ {data.vote_average.toFixed(1)}
              </span>
              <span className="text-white/80">
                ({String(data.vote_count)} {english ? "votes" : "голосов"})
              </span>
              <span className="text-white/50">•</span>
              <span>{year}</span>
              {runtime !== null && runtime > 0 && (
                <>
                  <span className="text-white/50">•</span>
                  <span>
                    {formatRuntime(runtime)}
                    {isTv ? (english ? " / ep" : " / эп") : ""}
                  </span>
                </>
              )}
              {isTv && (
                <>
                  <span className="text-white/50">•</span>
                  <span>
                    {String(data.number_of_seasons)}{" "}
                    {english
                      ? data.number_of_seasons === 1
                        ? "season"
                        : "seasons"
                      : data.number_of_seasons === 1
                        ? "сезон"
                        : data.number_of_seasons < 5
                          ? "сезона"
                          : "сезонов"}
                  </span>
                </>
              )}
            </div>

            {genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {genres.map((g, i) => (
                  <span
                    key={g.id}
                    className="border border-transparent bg-white/10 hover:bg-yellow-400/20 hover:border-yellow-400 rounded-full px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm text-white/85 hover:text-yellow-400 transition-colors cursor-pointer animate-[fade-in-up_0.4s_ease-out_both]"
                    style={{ animationDelay: `${String(0.15 + i * 0.04)}s` }}
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            <p className="text-sm sm:text-base md:text-lg leading-relaxed text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
              {data.overview !== ""
                ? data.overview
                : english
                  ? "No overview available."
                  : "Описание отсутствует."}
            </p>

            <div className="flex flex-wrap gap-2">
              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-yellow-400/15 hover:bg-yellow-400/25 text-yellow-400 font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl border border-yellow-400/40 hover:border-yellow-400 backdrop-blur-sm transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(250,204,21,0.3)] w-max"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <span>{english ? "Watch Trailer" : "Смотреть трейлер"}</span>
                </a>
              )}
              <WatchlistButton
                item={{
                  id: data.id,
                  kind: isTv ? "tv" : "movie",
                  title,
                  poster_path: data.poster_path,
                  vote_average: data.vote_average,
                }}
              />
              <ShareButton />
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mt-8 md:mt-10 text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)] animate-[fade-in-up_0.5s_ease-out_both]"
          style={{ animationDelay: "0.15s" }}
        >
          <InfoRow label={english ? "Status" : "Статус"} value={data.status} />
          {isTv ? (
            <>
              <InfoRow
                label={english ? "Episodes" : "Эпизоды"}
                value={String(data.number_of_episodes)}
              />
              <InfoRow
                label={english ? "Last air date" : "Последний эфир"}
                value={data.last_air_date ?? "—"}
              />
            </>
          ) : (
            <>
              <InfoRow
                label={english ? "Budget" : "Бюджет"}
                value={formatMoney(data.budget)}
              />
              <InfoRow
                label={english ? "Revenue" : "Сборы"}
                value={formatMoney(data.revenue)}
              />
            </>
          )}

          <InfoRow
            label={english ? "Original language" : "Язык оригинала"}
            value={data.original_language.toUpperCase()}
          />

          {data.homepage && (
            <div className="flex flex-col gap-1">
              <span className="text-white/70 text-xs sm:text-sm">
                {english ? "Homepage" : "Сайт"}
              </span>
              <a
                href={data.homepage}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 hover:underline break-all text-sm sm:text-base"
              >
                {data.homepage}
              </a>
            </div>
          )}

          {data.production_companies.length > 0 && (
            <div className="flex flex-col gap-1 sm:col-span-2 md:col-span-3">
              <span className="text-white/70 text-xs sm:text-sm">
                {english ? "Production" : "Производство"}
              </span>
              <span className="text-sm sm:text-base">
                {data.production_companies.map((c) => c.name).join(", ")}
              </span>
            </div>
          )}

          {data.production_countries.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-white/70 text-xs sm:text-sm">
                {english ? "Countries" : "Страны"}
              </span>
              <span className="text-sm sm:text-base">
                {data.production_countries.map((c) => c.name).join(", ")}
              </span>
            </div>
          )}

          {data.spoken_languages.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-white/70 text-xs sm:text-sm">
                {english ? "Languages" : "Языки"}
              </span>
              <span className="text-sm sm:text-base">
                {data.spoken_languages.map((l) => l.english_name).join(", ")}
              </span>
            </div>
          )}
        </div>
        {!isTv && (
          <div
            className="animate-[fade-in-up_0.5s_ease-out_both]"
            style={{ animationDelay: "0.25s" }}
          >
            <WatchPlayer
              tmdbId={mediaId}
              title={title}
              posterPath={data.poster_path}
              voteAverage={data.vote_average}
              kind="movie"
            />
          </div>
        )}

        {isTv && seasons.length > 0 && (
          <div
            className="mt-8 md:mt-10 animate-[fade-in-up_0.5s_ease-out_both]"
            style={{ animationDelay: "0.25s" }}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg sm:text-xl text-white font-semibold [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
                {english ? "Seasons" : "Сезоны"}
              </h2>
              {showSeasonControls && (
                <span className="text-white/60 text-[10px] sm:text-xs [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
                  {String(seasons.length)}{" "}
                  {english
                    ? "total · drag or scroll →"
                    : "всего · тяните или скролльте →"}
                </span>
              )}
            </div>

            <div className="relative">
              {showSeasonControls && (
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
                {seasons.map((s, i) => (
                  <NavLink
                    key={s.id}
                    to={`/tv/${mediaId}/season/${String(s.season_number)}`}
                    className="snap-start shrink-0 w-36 sm:w-44 md:w-48 bg-black/50 rounded-xl overflow-hidden border border-white/10 hover:border-white/30 transition-[transform,border-color] duration-300 hover:-translate-y-1 animate-[fade-in-up_0.4s_ease-out_both]"
                    style={{ animationDelay: `${String(0.3 + i * 0.04)}s` }}
                  >
                    <div className="aspect-[2/3] bg-black/40">
                      {s.poster_path !== null ? (
                        <img
                          src={`${IMG_BASE}/w500/${s.poster_path}`}
                          alt={s.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/40 text-xs sm:text-sm">
                          {english ? "No poster" : "Нет постера"}
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 sm:p-3 flex flex-col gap-1 text-white">
                      <h3 className="font-semibold text-xs sm:text-sm leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
                        {s.name}
                      </h3>
                      <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-white/70">
                        <span>{formatDate(s.air_date)}</span>
                        <span>•</span>
                        <span>
                          {String(s.episode_count)} {english ? "ep" : "эп"}
                        </span>
                      </div>
                      {s.vote_average > 0 && (
                        <span className="text-yellow-400 text-[10px] sm:text-xs font-semibold">
                          ★ {s.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        )}

        {recommendations.length > 0 && (
          <div
            className="animate-[fade-in-up_0.5s_ease-out_both]"
            style={{ animationDelay: "0.45s" }}
          >
            <Recommendations
              items={recommendations}
              title={english ? "You may also like" : "Вам может понравиться"}
            />
          </div>
        )}
        {cast.length > 0 && (
          <div
            className="animate-[fade-in-up_0.5s_ease-out_both]"
            style={{ animationDelay: "0.2s" }}
          >
            <CastList cast={cast} />
          </div>
        )}
        {videos && videos.results.length > 0 && (
          <div
            className="mt-8 md:mt-10 animate-[fade-in-up_0.5s_ease-out_both]"
            style={{ animationDelay: "0.35s" }}
          >
            <h2 className="text-lg sm:text-xl text-white font-semibold mb-4 [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
              {english ? "Videos" : "Видео"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {videos.results.slice(0, 6).map((v, i) => (
                <a
                  key={v.id}
                  href={`https://www.youtube.com/watch?v=${v.key}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group animate-[fade-in-up_0.4s_ease-out_both]"
                  style={{ animationDelay: `${String(0.4 + i * 0.05)}s` }}
                >
                  <img
                    src={`https://img.youtube.com/vi/${v.key}/hqdefault.jpg`}
                    alt={v.name}
                    className="rounded-lg w-full group-hover:opacity-80 transition"
                  />
                  <p className="text-white/90 text-xs sm:text-sm mt-1 truncate [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                    {v.name}
                  </p>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-1">
    <span className="text-white/70 text-xs sm:text-sm">{label}</span>
    <span className="text-sm sm:text-base">{value}</span>
  </div>
);
