const isBrowser = typeof window !== "undefined";

export const loadJson = <T>(key: string): T | null => {
  if (!isBrowser) return null;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  } catch (error) {
    console.warn(`Failed to load "${key}" from storage`, error);
    return null;
  }
};

export const saveJson = (key: string, value: unknown) => {
  if (!isBrowser) return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Failed to save "${key}" to storage`, error);
  }
};

export const removeStorageKey = (key: string) => {
  if (!isBrowser) return;

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Failed to remove "${key}" from storage`, error);
  }
};