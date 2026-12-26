import { useEffect, useState } from "react";
import { getWatchlist, type WatchlistItem } from "../utils/watchlist";

export const useWatchlist = (): WatchlistItem[] => {
  const [list, setList] = useState<WatchlistItem[]>(() => getWatchlist());

  useEffect(() => {
    const onChange = () => {
      setList(getWatchlist());
    };
    window.addEventListener("watchlist-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("watchlist-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  return list;
};