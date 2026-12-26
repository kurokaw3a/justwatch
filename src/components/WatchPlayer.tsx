import { useState } from "react";
import { isEnglish } from "../utils/language";
import { saveContinueItem } from "../utils/continueWatching";

type Server = "vidsrc" | "2embed" | "vidlink" | "vidfast";

const SERVERS: { id: Server; label: string }[] = [
  { id: "vidsrc", label: "VidSrc" },
  { id: "2embed", label: "2Embed" },
  { id: "vidlink", label: "VidLink" },
  { id: "vidfast", label: "VidFast" },
];

const buildUrl = (
  server: Server,
  tmdbId: string,
  season: string | null,
  episode: string | null,
): string => {
  const isTv = season !== null && episode !== null;

  switch (server) {
    case "vidsrc":
      return isTv
        ? `https://vidsrc.pm/embed/tv/${tmdbId}/${season}/${episode}`
        : `https://vidsrc.pm/embed/movie/${tmdbId}`;
    case "2embed":
      return isTv
        ? `https://www.2embed.cc/embedtv/${tmdbId}&s=${season}&e=${episode}`
        : `https://www.2embed.cc/embed/${tmdbId}`;
    case "vidlink":
      return isTv
        ? `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}`
        : `https://vidlink.pro/movie/${tmdbId}`;
    case "vidfast":
      return isTv
        ? `https://vidfast.pro/tv/${tmdbId}/${season}/${episode}`
        : `https://vidfast.pro/movie/${tmdbId}`;
  }
};

export const WatchPlayer = ({
  tmdbId,
  season = null,
  episode = null,
  title = "",
  posterPath = null,
  voteAverage = 0,
  kind = "movie",
}: {
  tmdbId: string;
  season?: string | null;
  episode?: string | null;
  title?: string;
  posterPath?: string | null;
  voteAverage?: number;
  kind?: "movie" | "tv";
}) => {
  const english = isEnglish();
  const [server, setServer] = useState<Server>("vidsrc");
  const [loaded, setLoaded] = useState(false);

  const url = buildUrl(server, tmdbId, season, episode);

  const changeServer = (next: Server) => {
    setLoaded(false);
    setServer(next);
  };

  const handleLoad = () => {
    setLoaded(true);
    if (title === "") return;
    const idNum = Number(tmdbId);
    if (!Number.isFinite(idNum)) return;
    const seasonNum = season !== null ? Number(season) : undefined;
    const episodeNum = episode !== null ? Number(episode) : undefined;
    saveContinueItem({
      id: idNum,
      kind,
      title,
      poster_path: posterPath,
      vote_average: voteAverage,
      ...(seasonNum !== undefined &&
      episodeNum !== undefined &&
      Number.isFinite(seasonNum) &&
      Number.isFinite(episodeNum)
        ? { season: seasonNum, episode: episodeNum }
        : {}),
    });
  };

  return (
    <div className="mt-6 md:mt-10">
      <div className="flex items-center justify-between mb-3 sm:mb-4 gap-3 flex-wrap">
        <h2 className="text-lg sm:text-xl text-white font-semibold [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
          {english ? "Watch" : "Смотреть"}
        </h2>

        <div className="flex items-center gap-1 bg-black/40 rounded-full p-1 border border-white/10 overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SERVERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                changeServer(s.id);
              }}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                server === s.id
                  ? "bg-yellow-400 text-black"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full aspect-video bg-black/60 rounded-xl overflow-hidden border border-white/10">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-white/70 text-xs sm:text-sm">
                {english ? "Loading player…" : "Загрузка плеера…"}
              </span>
            </div>
          </div>
        )}

        <iframe
          key={url}
          src={url}
          title={english ? "Video player" : "Видеоплеер"}
          className="w-full h-full"
          allowFullScreen
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="origin"
          onLoad={handleLoad}
        />
      </div>

      <p className="text-white/40 text-[10px] sm:text-xs mt-2 [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
        {english
          ? "If the player doesn't load, try another server above."
          : "Если плеер не загрузился, попробуйте другой сервер выше."}
      </p>
    </div>
  );
};