import { useState } from "react";
import { NavLink } from "react-router";
import { useGetGenresQuery } from "./api";
import { isEnglish } from "../utils/language";

export const GenresPage = () => {
  const english = isEnglish();
  const [kind, setKind] = useState<"movie" | "tv">("movie");

  const { data, isLoading, isError } = useGetGenresQuery(kind);

  const genres = data?.genres ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-[fade-in_0.4s_ease-out]">
        <h1 className="text-xl sm:text-2xl text-white font-semibold">
          {english ? "Genres" : "Жанры"}
        </h1>

        <div className="flex items-center gap-1 bg-black/40 rounded-full p-1 border border-white/10 w-max">
          <button
            type="button"
            onClick={() => {
              setKind("movie");
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
              kind === "movie"
                ? "bg-yellow-400 text-black"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {english ? "Movies" : "Фильмы"}
          </button>
          <button
            type="button"
            onClick={() => {
              setKind("tv");
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
              kind === "tv"
                ? "bg-yellow-400 text-black"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {english ? "TV" : "Сериалы"}
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 15 }, (_, i) => (
            <div
              key={i}
              className="h-12 bg-zinc-800/80 rounded-xl animate-pulse"
              style={{ animationDelay: `${String(i * 40)}ms` }}
            />
          ))}
        </div>
      )}

      {isError && (
        <p className="text-red-400 text-sm sm:text-base py-10 text-center">
          {english ? "Failed to load genres." : "Не удалось загрузить жанры."}
        </p>
      )}

      {!isLoading && !isError && genres.length === 0 && (
        <p className="text-zinc-400 py-10 text-center text-sm sm:text-base">
          {english ? "No genres available." : "Жанры недоступны."}
        </p>
      )}

      {!isLoading && !isError && genres.length > 0 && (
        <div
          key={`genres-${kind}`}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
        >
          {genres.map((g, i) => (
            <NavLink
              key={g.id}
              to={`/genres/${kind}/${String(g.id)}`}
              className="flex items-center justify-center text-center px-4 py-3 bg-white/10 hover:bg-yellow-400/20 border border-transparent hover:border-yellow-400 rounded-xl text-sm sm:text-base text-white/85 hover:text-yellow-400 font-medium transition-colors animate-[fade-in-up_0.4s_ease-out_both]"
              style={{ animationDelay: `${String(i * 30)}ms` }}
            >
              {g.name}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
};