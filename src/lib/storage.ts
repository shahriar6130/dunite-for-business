import { useSyncExternalStore } from "react";
import type { AppState } from "./types";

const STORAGE_KEY = "dunite.business.v1";

const empty: AppState = {
  company: null,
  jobs: [],
  sponsorships: [],
  notifications: [],
  onboardingDraft: null,
};

const isBrowser = typeof window !== "undefined";

let cache: AppState = empty;
let hydrated = false;

function load(): AppState {
  if (!isBrowser) return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return { ...empty, ...parsed };
  } catch {
    return empty;
  }
}

function persist(state: AppState) {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota — ignore */
  }
}

const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(fn: () => void) {
  if (isBrowser && !hydrated) {
    cache = load();
    hydrated = true;
    // sync across tabs
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        cache = load();
        emit();
      }
    });
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState(): AppState {
  if (isBrowser && !hydrated) {
    cache = load();
    hydrated = true;
  }
  return cache;
}

export function setState(updater: (s: AppState) => AppState) {
  cache = updater(getState());
  persist(cache);
  emit();
}

export function useAppState<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getState()),
    () => selector(empty),
  );
}

export function resetAll() {
  cache = empty;
  if (isBrowser) window.localStorage.removeItem(STORAGE_KEY);
  emit();
}
