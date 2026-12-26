import { NavLink, useParams } from "react-router";
import { useGetSeasonDetailsQuery } from "./api";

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

  const { data, isLoading, isError } = useGetSeasonDetailsQuery({
    tvId,
    seasonNumber: season,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 animate-[fade-in_0.3s_ease-out]">
        <div className="h-5 w-40 bg-zinc-800/80 rounded animate-pulse" />
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-48 sm:w-60 aspect-[2/3] bg-zinc-800/80 rounded-xl animate-pulse" />
          <div className="flex flex-col gap-4 flex-1">
            <div className="h-10 w-2/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-24 w-full bg-zinc-800/80 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <p className="text-red-400">Failed to load season details.</p>
        <NavLink
          to={`/tv/${tvId}`}
          className="text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded transition"
        >
          ← Back to show
        </NavLink>
      </div>
    );
  }

  const episodes = data.episodes;
  const poster = data.poster_path;
  const rating = data.vote_average > 0 ? data.vote_average.toFixed(1) : null;

  return (
    <div className="relative">
      <div className="relative z-1 pt-5 flex flex-col gap-8">
        <NavLink
          to={`/tv/${tvId}`}
          className="inline-block text-white/90 hover:text-white transition mb-2 [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]"
        >
          ← Back to show
        </NavLink>

        <div className="flex flex-col md:flex-row gap-8">
          {poster && (
            <img
              src={`${IMG_BASE}/w500/${poster}`}
              alt={data.name}
              className="w-48 sm:w-60 md:w-72 h-max rounded-xl shrink-0"
            />
          )}

          <div className="text-white flex flex-col gap-4 max-w-3xl">
            <div>
              <h1 className="text-3xl md:text-5xl font-semibold leading-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
                {data.name}
              </h1>
              <p className="text-white/70 text-sm mt-2 [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                Season {String(data.season_number)} ·{" "}
                {String(episodes.length)} episodes · {formatDate(data.air_date)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
              {rating !== null && (
                <span className="bg-yellow-400 text-black font-semibold px-2 py-1 rounded [text-shadow:none]">
                  ★ {rating}
                </span>
              )}
            </div>

            <p className="text-base md:text-lg leading-relaxed text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
              {data.overview !== "" ? data.overview : "No overview available."}
            </p>
          </div>
        </div>

        {episodes.length > 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-white text-xl font-semibold [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
              Episodes
            </h2>

            <div className="flex flex-col gap-3">
              {episodes.map((ep, i) => (
                <div
                  key={ep.id}
                  className="flex flex-col sm:flex-row gap-4 bg-black/50 rounded-xl overflow-hidden border border-white/10 hover:border-white/30 transition-[border-color] duration-300 animate-[fade-in-up_0.4s_ease-out_both]"
                  style={{ animationDelay: `${String(i * 30)}ms` }}
                >
                  <div className="sm:w-64 shrink-0 aspect-video bg-black/40">
                    {ep.still_path !== null ? (
                      <img
                        src={`${IMG_BASE}/w500/${ep.still_path}`}
                        alt={ep.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/40 text-sm">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col gap-2 text-white flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-white/50 text-sm font-mono">
                        E{String(ep.episode_number).padStart(2, "0")}
                      </span>
                      <h3 className="font-semibold text-base leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
                        {ep.name}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-white/60">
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
                      <p className="text-white/80 text-sm leading-relaxed line-clamp-3">
                        {ep.overview}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {episodes.length === 0 && (
          <p className="text-zinc-400 py-10 text-center">
            No episodes available for this season.
          </p>
        )}
      </div>
    </div>
  );
};