const LANG_KEY = "justwatchlanguage";

export const getLanguage = (): string =>
  localStorage.getItem(LANG_KEY) ?? "en";

export const isEnglish = (): boolean => getLanguage() === "en";