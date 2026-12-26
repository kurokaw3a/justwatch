import { NavLink, useParams } from "react-router";
import { useGetPersonCreditsQuery, useGetPersonQuery } from "./api";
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

const calcAge = (
  birthday: string | null,
  deathday: string | null,
): number | null => {
  if (birthday === null || birthday === "") return null;
  const birth = new Date(birthday);
  const end =
    deathday !== null && deathday !== "" ? new Date(deathday) : new Date();
  if (Number.isNaN(birth.getTime())) return null;
  let age = end.getFullYear() - birth.getFullYear();
  const m = end.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && end.getDate() < birth.getDate())) age--;
  return age;
};

export const PersonPage = () => {
  const { id } = useParams();
  const personId = id ?? "";
  const english = isEnglish();

  const { data: person, isLoading, isError } = useGetPersonQuery(personId);
  const { data: credits } = useGetPersonCreditsQuery(personId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 animate-[fade-in_0.3s_ease-out]">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-40 sm:w-56 aspect-[2/3] bg-zinc-800/80 rounded-xl animate-pulse" />
          <div className="flex flex-col gap-4 flex-1">
            <div className="h-10 w-1/2 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-zinc-800/80 rounded animate-pulse" />
            <div className="h-24 w-full bg-zinc-800/80 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !person) {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <p className="text-red-400 text-sm sm:text-base">
          {english ? "Failed to load person." : "Не удалось загрузить данные."}
        </p>
        <NavLink
          to="/"
          className="text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded transition"
        >
          ← {english ? "Home" : "На главную"}
        </NavLink>
      </div>
    );
  }

  const photo = person.profile_path;
  const age = calcAge(person.birthday, person.deathday);
  const filmography = (credits?.cast ?? [])
    .filter((c) => c.poster_path !== null)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 30);

  return (
    <div className="flex flex-col gap-8">
      <NavLink
        to="/"
        className="text-white/90 hover:text-white text-sm sm:text-base transition w-max animate-[fade-in_0.4s_ease-out]"
      >
        ← {english ? "Home" : "На главную"}
      </NavLink>

      <div
        className="flex flex-col md:flex-row gap-6 md:gap-8 animate-[fade-in-up_0.5s_ease-out_both]"
        style={{ animationDelay: "0.05s" }}
      >
        {photo && (
          <img
            src={`${IMG_BASE}/w500/${photo}`}
            alt={person.name}
            className="w-40 sm:w-56 md:w-72 h-max rounded-xl shrink-0"
          />
        )}

        <div className="text-white flex flex-col gap-4 max-w-3xl min-w-0">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight break-words [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
              {person.name}
            </h1>
            {person.known_for_department !== "" && (
              <p className="text-white/70 text-xs sm:text-sm mt-2">
                {person.known_for_department}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-white/80">
            {person.birthday !== null && (
              <div>
                <span className="text-white/50">
                  {english ? "Born" : "Родился"}:
                </span>{" "}
                {formatDate(person.birthday)}
                {age !== null && ` (${String(age)})`}
              </div>
            )}
            {person.place_of_birth !== null && (
              <div>
                <span className="text-white/50">
                  {english ? "Place" : "Место"}:
                </span>{" "}
                {person.place_of_birth}
              </div>
            )}
          </div>

          {person.biography !== "" && (
            <p className="text-sm sm:text-base leading-relaxed text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
              {person.biography}
            </p>
          )}
        </div>
      </div>

      {filmography.length > 0 && (
        <div
          className="animate-[fade-in-up_0.5s_ease-out_both]"
          style={{ animationDelay: "0.15s" }}
        >
          <h2 className="text-lg sm:text-xl text-white font-semibold mb-4 [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
            {english ? "Known for" : "Известные работы"}
          </h2>
          <div className="grid grid-cols-2 gap-2 xs:grid-cols-3 xs:gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 md:gap-5">
            {filmography.map((el, i) => {
              if (!el.poster_path) return null;
              const isTv = el.media_type === "tv";
              const type = isTv ? "tv" : "movies";
              const title = isTv
                ? (el.name ?? el.original_name ?? "Untitled")
                : (el.title ?? el.original_title ?? "Untitled");
              const rating =
                el.vote_average > 0 ? el.vote_average.toFixed(1) : null;
              return (
                <NavLink
                  key={`${el.media_type}-${String(el.id)}`}
                  to={`/${type}/${String(el.id)}/${encodeURIComponent(title)}`}
                  className="group relative animate-[fade-in-up_0.4s_ease-out_both]"
                  style={{ animationDelay: `${String(i * 30)}ms` }}
                >
                  <img
                    className="w-full aspect-[2/3] object-cover transition duration-300 group-hover:-translate-y-2 group-hover:brightness-75 cursor-pointer select-none rounded-md"
                    src={`${IMG_BASE}/w1280/${el.poster_path}`}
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
        </div>
      )}
    </div>
  );
};
