"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomFloat } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { RotateCcw, Zap } from "lucide-react";

const ROUNDS = 5;
const BEST_KEY = "reaction-time-best";

type Phase = "idle" | "waiting" | "go" | "early" | "result" | "done";

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export default function ReactionTimePage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [best, setBest] = useRecord<number | null>(BEST_KEY, null);
  const timerRef = useRef<number | null>(null);
  const goAtRef = useRef(0);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const startWaiting = useCallback(() => {
    setPhase("waiting");
    const delay = 1500 + randomFloat() * 2500; // 1.5~4초 사이 무작위
    timerRef.current = window.setTimeout(() => {
      goAtRef.current = performance.now();
      setPhase("go");
    }, delay);
  }, []);

  const reset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setTimes([]);
    setLast(null);
    setPhase("idle");
  };

  const handlePress = useCallback(() => {
    switch (phase) {
      case "idle":
      case "result":
      case "early":
        startWaiting();
        break;
      case "waiting":
        if (timerRef.current) window.clearTimeout(timerRef.current);
        setPhase("early");
        break;
      case "go": {
        const ms = Math.round(performance.now() - goAtRef.current);
        const next = [...times, ms];
        setLast(ms);
        setTimes(next);
        if (next.length >= ROUNDS) {
          const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
          if (best === null || avg < best) {
            setBest(avg);
          }
          setPhase("done");
        } else {
          setPhase("result");
        }
        break;
      }
      case "done":
        setTimes([]);
        setLast(null);
        startWaiting();
        break;
    }
  }, [phase, times, best, setBest, startWaiting]);

  // 스페이스·엔터로도 누를 수 있게 한다
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "BUTTON"].includes(target.tagName)) return;
      e.preventDefault();
      if (!e.repeat) handlePress();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handlePress]);

  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null;

  const panel: Record<Phase, { bg: string; title: string; sub: string }> = {
    idle: { bg: "bg-sky-600", title: "눌러서 시작", sub: `화면이 초록색으로 바뀌면 바로 누르세요 · ${ROUNDS}번 잽니다` },
    waiting: { bg: "bg-rose-600", title: "기다리세요…", sub: "초록색이 되면 누르세요" },
    go: { bg: "bg-emerald-500", title: "지금!", sub: "" },
    early: { bg: "bg-amber-500", title: "너무 빨랐어요", sub: "초록색이 되기 전에 눌렀어요. 눌러서 다시 하세요" },
    result: { bg: "bg-sky-600", title: `${last} ms`, sub: `${times.length}/${ROUNDS} · 눌러서 다음` },
    done: { bg: "bg-indigo-600", title: `평균 ${avg} ms`, sub: "눌러서 다시 하기" },
  };
  const p = panel[phase];

  return (
    <ToolLayout
      title="반응속도 테스트"
      description="화면이 초록색으로 바뀌는 순간 눌러 반응속도를 밀리초로 잽니다"
    >
      <div className="space-y-4">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            handlePress();
          }}
          className={`w-full h-72 sm:h-80 rounded-xl ${p.bg} text-white flex flex-col items-center justify-center gap-2 select-none touch-manipulation transition-colors duration-75`}
          aria-live="polite"
        >
          <Zap className="h-10 w-10 opacity-80" />
          <span className="text-4xl sm:text-5xl font-bold tabular-nums">{p.title}</span>
          {p.sub && <span className="text-sm sm:text-base opacity-90">{p.sub}</span>}
        </button>

        <Card className="p-4 gap-3">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-xs text-muted-foreground">평균</div>
              <div className="text-xl font-semibold tabular-nums">{avg !== null ? `${avg} ms` : "–"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">중앙값</div>
              <div className="text-xl font-semibold tabular-nums">{times.length ? `${median(times)} ms` : "–"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">내 최고 평균</div>
              <div className="text-xl font-semibold tabular-nums">{best !== null ? `${best} ms` : "–"}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {Array.from({ length: ROUNDS }, (_, i) => (
              <span
                key={i}
                className={`px-3 py-1 rounded-full text-sm tabular-nums border ${times[i] !== undefined ? "bg-muted" : "text-muted-foreground"}`}
              >
                {times[i] !== undefined ? `${times[i]} ms` : `${i + 1}회`}
              </span>
            ))}
          </div>
          <div className="flex justify-center">
            <Button size="sm" variant="outline" onClick={reset}>
              <RotateCcw className="h-3.5 w-3.5" />
              처음부터
            </Button>
          </div>
        </Card>

        <p className="text-xs text-muted-foreground">
          마우스·터치·스페이스바 모두 됩니다. 사람의 시각 반응속도는 보통 200~300ms 사이이며, 기기와 화면 주사율에
          따라 수십 ms 차이가 날 수 있어요. 최고 기록은 이 브라우저에만 저장됩니다.
        </p>
      </div>
    </ToolLayout>
  );
}
