"use client";

import { useCallback, useSyncExternalStore } from "react";

// 게임 기록을 localStorage 에 두고 화면과 맞춘다. 정적 빌드(서버)에서는 기본값을 그린다.

const PREFIX = "alphak-game:";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export function useRecord<T>(key: string, fallback: T): [T, (value: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  let value = fallback;
  if (raw) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  const save = useCallback(
    (next: T) => {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(next));
      } catch {
        /* 사생활 보호 모드 등 — 기록 없이 계속한다 */
      }
      listeners.forEach((l) => l());
    },
    [key],
  );
  return [value, save];
}
