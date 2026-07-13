// KeyValueStore implementation over chrome.storage.local.

import type { KeyValueStore } from "@/core/ports";

export const chromeLocalStore: KeyValueStore = {
  get<T>(key: string): Promise<T | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(key, (result: Record<string, unknown>) => {
        resolve((result[key] as T | undefined) ?? null);
      });
    });
  },
  set<T>(key: string, value: T): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => resolve());
    });
  },
};
