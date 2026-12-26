const WL_KEY = "justwatchwatchlist";

export interface WatchlistItem {
  id: number;
  kind: "movie" | "tv";
  title: string;
  poster_path: string | null;
  vote_average: number;
  addedAt: number;
}

export const getWatchlist = (): WatchlistItem[] => {
  try {
    const raw = localStorage.getItem(WL_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as WatchlistItem[];
  } catch {
    return [];
  }
};

export const isInWatchlist = (id: number, kind: "movie" | "tv"): boolean =>
  getWatchlist().some((item) => item.id === id && item.kind === kind);

export const addToWatchlist = (item: Omit<WatchlistItem, "addedAt">): void => {
  const list = getWatchlist();
  if (list.some((i) => i.id === item.id && i.kind === item.kind)) return;
  const next: WatchlistItem[] = [
    { ...item, addedAt: Date.now() },
    ...list,
  ];
  localStorage.setItem(WL_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("watchlist-change"));
};

export const removeFromWatchlist = (id: number, kind: "movie" | "tv"): void => {
  const list = getWatchlist().filter(
    (i) => !(i.id === id && i.kind === kind),
  );
  localStorage.setItem(WL_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("watchlist-change"));
};

export const toggleWatchlist = (item: Omit<WatchlistItem, "addedAt">): boolean => {
  if (isInWatchlist(item.id, item.kind)) {
    removeFromWatchlist(item.id, item.kind);
    return false;
  }
  addToWatchlist(item);
  return true;
};