"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRecord } from "@/lib/games/useRecord";
import { MousePointerClick, RotateCcw, Trophy } from "lucide-react";

const DURATIONS = [5, 10, 30] as const;
type Duration = (typeof DURATIONS)[number];
type Phase = "ready" | "running" | "done";

export default function ClickSpeedPage() {
  const [duration, setDuration] = useState<Duration>(5);
  const [phase, setPhase] = useState<Phase>("ready");
  const [clicks, setClicks] = useState(0);
  const [left, setLeft] = useState<number>(5000);
  const [best, setBest] = useRecord<Partial<Record<string, number>>>("click-speed-best", {});
  const endAt = useRef(0);
  const countRef = useRef(0);

  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      const remain = endAt.current - performance.now();
      if (remain > 0) {
        setLeft(remain);
        return;
      }
      window.clearInterval(id);
      setLeft(0);
      setPhase("done");
      const cps = countRef.current / duration;
      const key = String(duration);
      if (!best[key] || cps > best[key]!) setBest({ ...best, [key]: cps });
    }, 50);
    return () => window.clearInterval(id);
  }, [phase, duration, best, setBest]);

  const reset = (d: Duration = duration) => {
    setDuration(d);
    setPhase("ready");
    setClicks(0);
    setLeft(d * 1000);
    countRef.current = 0;
  };

  const press = () => {
    if (phase === "done") return;
    if (phase === "ready") {
      endAt.current = performance.now() + duration * 1000;
      setPhase("running");
    }
    countRef.current += 1;
    setClicks(countRef.current);
  };

  const key = String(duration);
  const cps = phase === "done" ? clicks / duration : 0;

  return (
    <ToolLayout title="클릭 속도 테스트" description="정해진 시간 동안 몇 번 클릭하는지 세어 초당 클릭 수를 잽니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {DURATIONS.map((d) => (
              <Button
                key={d}
                size="sm"
                variant={duration === d ? "default" : "outline"}
                onClick={() => reset(d)}
                disabled={phase === "running"}
              >
                {d}초
              </Button>
            ))}
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              {best[key] ? `${best[key]!.toFixed(2)}회/초` : "기록 없음"}
            </span>
          </div>
        </Card>

        <button
          type="button"
          onPointerDown={press}
          disabled={phase === "done"}
          className={`w-full h-72 rounded-xl border-2 flex flex-col items-center justify-center gap-2 select-none touch-manipulation transition-colors ${
            phase === "running"
              ? "bg-primary/15 border-primary active:bg-primary/25"
              : phase === "done"
                ? "bg-muted"
                : "bg-card hover:bg-accent border-dashed"
          }`}
        >
          {phase === "ready" && (
            <>
              <MousePointerClick className="h-10 w-10 text-muted-foreground" />
              <span className="text-lg font-medium">여기를 누르면 시작해요</span>
              <span className="text-sm text-muted-foreground">{duration}초 동안 최대한 빨리 누르세요</span>
            </>
          )}
          {phase === "running" && (
            <>
              <span className="text-6xl font-bold tabular-nums">{clicks}</span>
              <span className="text-lg tabular-nums text-muted-foreground">{(left / 1000).toFixed(1)}초 남음</span>
            </>
          )}
          {phase === "done" && (
            <>
              <span className="text-5xl font-bold tabular-nums">{cps.toFixed(2)}회/초</span>
              <span className="text-muted-foreground">
                {duration}초 동안 {clicks}번 눌렀어요
              </span>
            </>
          )}
        </button>

        {phase === "done" && (
          <div className="flex justify-center">
            <Button onClick={() => reset()}>
              <RotateCcw className="h-4 w-4" />
              다시 하기
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
