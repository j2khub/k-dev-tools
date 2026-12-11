"use client";

import { useEffect, useState } from "react";

// 게임용 스톱워치. 시작·정지는 이벤트 처리기에서만 부르고, 화면 갱신은 0.1초 간격 타이머가 맡는다.

export function useStopwatch() {
  const [startAt, setStartAt] = useState<number | null>(null);
  const [stopAt, setStopAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  const running = startAt !== null && stopAt === null;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(id);
  }, [running]);

  const elapsed = startAt === null ? 0 : (stopAt ?? Math.max(now, startAt)) - startAt;

  const start = () => {
    const t = performance.now();
    setStartAt(t);
    setNow(t);
    setStopAt(null);
  };

  /** 멈추고 지금까지 걸린 시간(ms)을 돌려준다. */
  const stop = () => {
    const t = performance.now();
    setStopAt(t);
    return startAt === null ? 0 : t - startAt;
  };

  const reset = () => {
    setStartAt(null);
    setStopAt(null);
    setNow(0);
  };

  return { elapsed, running, started: startAt !== null, start, stop, reset };
}

/** 밀리초를 "12.3초" 또는 "1분 02.3초"로 나타낸다. */
export function formatSeconds(ms: number): string {
  const total = ms / 1000;
  if (total < 60) return `${total.toFixed(1)}초`;
  const m = Math.floor(total / 60);
  const s = (total - m * 60).toFixed(1).padStart(4, "0");
  return `${m}분 ${s}초`;
}
