const KEY = "devlens-bookmarks";
const DEV_KEY = "devlens-saved-devs";

export interface SavedDev {
  login: string;
  name: string | null;
}

export function getBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleBookmarkInStorage(fullName: string): string[] {
  const current = getBookmarks();
  const updated = current.includes(fullName)
    ? current.filter((b) => b !== fullName)
    : [...current, fullName];
  localStorage.setItem(KEY, JSON.stringify(updated));
  return updated;
}

export function getDevBookmarks(): SavedDev[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(DEV_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleDevBookmarkInStorage(dev: SavedDev): SavedDev[] {
  const current = getDevBookmarks();
  const isSaved = current.some((d) => d.login === dev.login);
  const updated = isSaved
    ? current.filter((d) => d.login !== dev.login)
    : [...current, dev];
  localStorage.setItem(DEV_KEY, JSON.stringify(updated));
  return updated;
}

const PALETTE = ["#7c3aed", "#0891b2", "#d97706", "#059669", "#dc2626", "#db2777"];

export function devColor(login: string): string {
  let h = 0;
  for (let i = 0; i < login.length; i++) h = (Math.imul(31, h) + login.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}
