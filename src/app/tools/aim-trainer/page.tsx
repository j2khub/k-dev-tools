"use client";

import { useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomFloat } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { Crosshair, RotateCcw, Trophy } from "lucide-react";

const TARGETS = 20;
const SIZES = { large: { label: "큼", px: 72 }, medium: { label: "보통", px: 52 }, small: { label: "작음", px: 36 } } as const;
type Size = keyof typeof SIZES;
type Phase = "ready" | "running" | "done";

interface Spot {
  x: number; // 0~1, 과녁 중심
  y: number;
}

function nextSpot(prev: Spot | null): Spot {
  // 바로 전 자리와 너무 가깝지 않게 뽑는다
  for (let k = 0; k < 20; k++) {
    const s = { x: 0.08 + randomFloat() * 0.84, y: 0.1 + randomFloat() * 0.8 };
    if (!prev || Math.hypot(s.x - prev.x, s.y - prev.y) > 0.25) return s;
  }
  return { x: 0.5, y: 0.5 };
}

export default function AimTrainerPage() {
  const [size, setSize] = useState<Size>("medium");
  const [phase, setPhase] = useState<Phase>("ready");
  const [spot, setSpot] = useState<Spot | null>(null);
  const [times, setTimes] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [best, setBest] = useRecord<Partial<Record<Size, number>>>("aim-trainer-best", {});
  const shownAt = useRef(0);

  const start = () => {
    setPhase("running");
    setTimes([]);
    setMisses(0);
    setSpot(nextSpot(null));
    shownAt.current = performance.now();
  };

  const reset = (s: Size = size) => {
    setSize(s);
    setPhase("ready");
    setSpot(null);
    setTimes([]);
    setMisses(0);
  };

  const hit = (e: React.PointerEvent) => {
    e.stopPropagation();
    const ms = performance.now() - shownAt.current;
    const next = [...times, ms];
    setTimes(next);
    if (next.length >= TARGETS) {
      setPhase("done");
      setSpot(null);
      const avg = next.reduce((a, b) => a + b, 0) / next.length;
      if (!best[size] || avg < best[size]!) setBest({ ...best, [size]: avg });
      return;
    }
    setSpot(nextSpot(spot));
    shownAt.current = performance.now();
  };

  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  const accuracy = times.length + misses ? (times.length / (times.length + misses)) * 100 : 100;
  const px = SIZES[size].px;

  return (
    <ToolLayout title="에임 연습" description="화면 곳곳에 나타나는 과녁을 빠르고 정확하게 누르는 연습을 합니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">과녁 크기</span>
            {(Object.keys(SIZES) as Size[]).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={size === s ? "default" : "outline"}
                onClick={() => reset(s)}
                disabled={phase === "running"}
              >
                {SIZES[s].label}
              </Button>
            ))}
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              {best[size] ? `평균 ${Math.round(best[size]!)}ms` : "기록 없음"}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm tabular-nums">
            <span>
              맞힌 과녁 {times.length} / {TARGETS}
            </span>
            <span>빗나감 {misses}번</span>
            <span>정확도 {accuracy.toFixed(0)}%</span>
            {times.length > 0 && <span>평균 {Math.round(avg)}ms</span>}
          </div>
        </Card>

        <div
          className="relative w-full h-[360px] sm:h-[420px] rounded-xl border bg-card overflow-hidden select-none touch-manipulation"
          onPointerDown={() => phase === "running" && setMisses((m) => m + 1)}
        >
          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-4">
              <Crosshair className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                과녁 {TARGETS}개가 하나씩 나타나요. 빗나간 클릭은 정확도에 반영돼요.
              </p>
              <Button onClick={start}>시작</Button>
            </div>
          )}
          {phase === "running" && spot && (
            <button
              type="button"
              aria-label="과녁"
              onPointerDown={hit}
              className="absolute rounded-full bg-rose-500 ring-4 ring-rose-500/30 flex items-center justify-center"
              style={{
                width: px,
                height: px,
                left: `calc(${spot.x * 100}% - ${px / 2}px)`,
                top: `calc(${spot.y * 100}% - ${px / 2}px)`,
              }}
            >
              <span className="w-1/2 h-1/2 rounded-full bg-white/90 flex items-center justify-center">
                <span className="w-1/2 h-1/2 rounded-full bg-rose-500" />
              </span>
            </button>
          )}
          {phase === "done" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center p-4">
              <div className="text-4xl font-bold tabular-nums">평균 {Math.round(avg)}ms</div>
              <div className="text-muted-foreground tabular-nums">
                정확도 {accuracy.toFixed(0)}% · 가장 빠름 {Math.round(Math.min(...times))}ms
              </div>
              <Button className="mt-2" onClick={start}>
                <RotateCcw className="h-4 w-4" />
                다시 하기
              </Button>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
