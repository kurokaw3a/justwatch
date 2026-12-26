const CW_KEY = "justwatchcontinuewatching";

export interface ContinueItem {
  id: number;
  kind: "movie" | "tv";
  title: string;
  poster_path: string | null;
  vote_average: number;
  season?: number;
  episode?: number;
  watchedAt: number;
}

const MAX_ITEMS = 20;

export const getContinueList = (): ContinueItem[] => {
  try {
    const raw = localStorage.getItem(CW_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ContinueItem[];
  } catch {
    return [];
  }
};

export const saveContinueItem = (
  item: Omit<ContinueItem, "watchedAt">,
): void => {
  const list = getContinueList().filter(
    (i) => !(i.id === item.id && i.kind === item.kind),
  );
  const next: ContinueItem[] = [
    { ...item, watchedAt: Date.now() },
    ...list,
  ].slice(0, MAX_ITEMS);
  localStorage.setItem(CW_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("continue-change"));
};

export const removeContinueItem = (id: number, kind: "movie" | "tv"): void => {
  const list = getContinueList().filter(
    (i) => !(i.id === id && i.kind === kind),
  );
  localStorage.setItem(CW_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("continue-change"));
};

export const clearContinueList = (): void => {
  localStorage.removeItem(CW_KEY);
  window.dispatchEvent(new Event("continue-change"));
};