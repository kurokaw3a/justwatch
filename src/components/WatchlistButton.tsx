import { useEffect, useState } from "react";
import {
  isInWatchlist,
  toggleWatchlist,
  type WatchlistItem,
} from "../utils/watchlist";
import { isEnglish } from "../utils/language";

export const WatchlistButton = ({
  item,
}: {
  item: Omit<WatchlistItem, "addedAt">;
}) => {
  const english = isEnglish();
  const [inList, setInList] = useState<boolean>(() =>
    isInWatchlist(item.id, item.kind),
  );

  useEffect(() => {
    const onChange = () => {
      setInList(isInWatchlist(item.id, item.kind));
    };
    window.addEventListener("watchlist-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("watchlist-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [item.id, item.kind]);

  return (
    <button
      type="button"
      onClick={() => {
        const added = toggleWatchlist(item);
        setInList(added);
      }}
      className={`inline-flex items-center gap-2 font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl border backdrop-blur-sm transition-all duration-250 cursor-pointer ${
        inList
          ? "bg-yellow-400 text-black border-yellow-400 hover:bg-yellow-300"
          : "bg-white/10 text-white border-white/30 hover:bg-yellow-400/15 hover:text-yellow-400 hover:border-yellow-400"
      }`}
    >
      {inList ? (
        <>
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span>{english ? "In list" : "В списке"}</span>
        </>
      ) : (
        <>
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>{english ? "My list" : "В список"}</span>
        </>
      )}
    </button>
  );
};
