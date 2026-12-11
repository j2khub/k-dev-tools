"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shuffle } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { formatSeconds, useStopwatch } from "@/lib/games/useStopwatch";
import { RotateCcw, Trophy } from "lucide-react";

const SIZES = [3, 4, 5] as const;
type Size = (typeof SIZES)[number];

export default function NumberOrderPage() {
  const [size, setSize] = useState<Size>(5);
  const [cells, setCells] = useState<number[] | null>(null);
  const [nextNum, setNextNum] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [result, setResult] = useState<number | null>(null);
  const [best, setBest] = useRecord<Partial<Record<string, number>>>("number-order-best", {});
  const watch = useStopwatch();
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const total = size * size;
  const key = String(size);

  const start = (s: Size = size) => {
    setSize(s);
    setCells(shuffle(Array.from({ length: s * s }, (_, i) => i + 1)));
    setNextNum(1);
    setMistakes(0);
    setWrongCell(null);
    setResult(null);
    watch.start();
  };

  const press = (i: number) => {
    if (!cells || result !== null) return;
    if (cells[i] !== nextNum) {
      if (cells[i] > nextNum) {
        setMistakes((m) => m + 1);
        setWrongCell(i);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setWrongCell(null), 300);
      }
      return;
    }
    if (nextNum === total) {
      const ms = watch.stop();
      setResult(ms);
      setNextNum(total + 1);
      if (!best[key] || ms < best[key]!) setBest({ ...best, [key]: ms });
      return;
    }
    setNextNum(nextNum + 1);
  };

  return (
    <ToolLayout title="순서대로 누르기" description="흩어진 숫자를 1부터 차례로 빠르게 누르는 집중력 게임입니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {SIZES.map((s) => (
              <Button key={s} size="sm" variant={size === s ? "default" : "outline"} onClick={() => start(s)}>
                {s}×{s}
              </Button>
            ))}
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              {best[key] ? formatSeconds(best[key]!) : "기록 없음"}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm tabular-nums">
            <span>시간 {formatSeconds(result ?? watch.elapsed)}</span>
            <span>다음 숫자 {Math.min(nextNum, total)}</span>
            <span>실수 {mistakes}번</span>
          </div>
          {!cells && <p className="text-sm text-muted-foreground">판 크기를 누르면 바로 시작해요.</p>}
          {result !== null && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-medium text-emerald-600">
                {formatSeconds(result)}에 끝냈어요{mistakes ? ` (실수 ${mistakes}번)` : "! 실수 없이 완벽해요"}
              </p>
              <Button size="sm" onClick={() => start()}>
                <RotateCcw className="h-4 w-4" />
                다시
              </Button>
            </div>
          )}
        </Card>

        <div
          className="grid gap-2 mx-auto w-full"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, maxWidth: size * 84 }}
        >
          {Array.from({ length: total }, (_, i) => {
            const n = cells?.[i];
            const gone = n !== undefined && n < nextNum;
            return (
              <button
                key={`${size}-${i}`}
                type="button"
                onPointerDown={() => press(i)}
                disabled={!cells}
                className={`aspect-square rounded-lg border text-2xl sm:text-3xl font-bold tabular-nums select-none transition-colors ${
                  gone
                    ? "bg-transparent border-dashed text-transparent"
                    : wrongCell === i
                      ? "bg-rose-500/30 border-rose-500"
                      : "bg-card hover:bg-accent"
                }`}
              >
                {cells ? n : ""}
              </button>
            );
          })}
        </div>
      </div>
    </ToolLayout>
  );
}
