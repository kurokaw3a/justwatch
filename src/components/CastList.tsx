import { NavLink } from "react-router";
import type { CastMember } from "../pages/types";
import { isEnglish } from "../utils/language";

const IMG_BASE = "https://image.tmdb.org/t/p";

export const CastList = ({ cast }: { cast: CastMember[] }) => {
  const english = isEnglish();
  const visible = cast.slice(0, 15);

  if (visible.length === 0) return null;

  return (
    <div className="mt-8 md:mt-10">
      <h2 className="text-lg sm:text-xl text-white font-semibold mb-4 [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
        {english ? "Cast" : "В ролях"}
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {visible.map((person, i) => (
          <NavLink
            key={person.id}
            to={`/person/${String(person.id)}`}
            className="flex items-center gap-3 bg-black/50 hover:bg-black/70 border border-white/10 hover:border-yellow-400/60 rounded-xl p-2.5 transition-colors animate-[fade-in-up_0.4s_ease-out_both] group"
            style={{ animationDelay: `${String(0.3 + i * 0.03)}s` }}
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-zinc-800 shrink-0">
              {person.profile_path !== null ? (
                <img
                  src={`${IMG_BASE}/w185/${person.profile_path}`}
                  alt={person.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                  {person.name.slice(0, 1)}
                </div>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-white text-xs sm:text-sm font-semibold truncate group-hover:text-yellow-400 transition-colors">
                {person.name}
              </span>
              {person.character !== "" && (
                <span className="text-white/60 text-[10px] sm:text-xs truncate">
                  {person.character}
                </span>
              )}
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  );
};