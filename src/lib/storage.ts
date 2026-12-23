/** Preference keys. Only theme and favorites are ever stored. */
export const STORAGE_KEYS = {
  theme: 'devtoolbox:theme',
  favorites: 'devtoolbox:favorites',
} as const;

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be full or blocked; preferences are best-effort only.
  }
}
