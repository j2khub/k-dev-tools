"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shuffle } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { formatSeconds, useStopwatch } from "@/lib/games/useStopwatch";
import { Bomb, Flag, RotateCcw, Trophy } from "lucide-react";

const LEVELS = {
  easy: { label: "초급", rows: 9, cols: 9, mines: 10 },
  normal: { label: "중급", rows: 16, cols: 16, mines: 40 },
  hard: { label: "고급", rows: 16, cols: 30, mines: 99 },
} as const;
type Level = keyof typeof LEVELS;
type Status = "ready" | "playing" | "won" | "lost";

const NUMBER_COLOR = [
  "",
  "text-blue-600 dark:text-blue-400",
  "text-emerald-600 dark:text-emerald-400",
  "text-rose-600 dark:text-rose-400",
  "text-indigo-700 dark:text-indigo-300",
  "text-amber-700 dark:text-amber-400",
  "text-cyan-700 dark:text-cyan-400",
  "text-foreground",
  "text-muted-foreground",
];

function neighbors(i: number, rows: number, cols: number): number[] {
  const r = Math.floor(i / cols);
  const c = i % cols;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc);
    }
  }
  return out;
}

export default function MinesweeperPage() {
  const [level, setLevel] = useState<Level>("easy");
  const [mines, setMines] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<Status>("ready");
  const [hit, setHit] = useState<number | null>(null);
  const [flagMode, setFlagMode] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [best, setBest] = useRecord<Partial<Record<Level, number>>>("minesweeper-best", {});
  const watch = useStopwatch();

  const { rows, cols, mines: mineCount } = LEVELS[level];
  const total = rows * cols;

  const reset = (next: Level = level) => {
    setLevel(next);
    setMines(new Set());
    setRevealed(new Set());
    setFlags(new Set());
    setStatus("ready");
    setHit(null);
    setResult(null);
    watch.reset();
  };

  const adjacent = (i: number, mineSet: Set<number>) =>
    neighbors(i, rows, cols).filter((n) => mineSet.has(n)).length;

  /** 여러 칸을 연다. 숫자 0 인 칸은 주변으로 퍼진다. 지뢰를 열면 그 칸을 돌려준다. */
  const openCells = (start: number[], mineSet: Set<number>, base: Set<number>) => {
    const next = new Set(base);
    const stack = [...start];
    let boom: number | null = null;
    while (stack.length) {
      const i = stack.pop()!;
      if (next.has(i) || flags.has(i)) continue;
      if (mineSet.has(i)) {
        boom = i;
        continue;
      }
      next.add(i);
      if (adjacent(i, mineSet) === 0) stack.push(...neighbors(i, rows, cols));
    }
    return { next, boom };
  };

  const finish = (next: Set<number>, boom: number | null, mineSet: Set<number>) => {
    setRevealed(next);
    if (boom !== null) {
      setHit(boom);
      setStatus("lost");
      watch.stop();
      return;
    }
    if (next.size === total - mineSet.size) {
      const ms = watch.stop();
      setResult(ms);
      setStatus("won");
      setFlags(new Set(mineSet));
      if (!best[level] || ms < best[level]!) setBest({ ...best, [level]: ms });
    }
  };

  const toggleFlag = (i: number) => {
    if (status !== "playing" || revealed.has(i)) return;
    const next = new Set(flags);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setFlags(next);
  };

  const reveal = (i: number) => {
    if (status === "won" || status === "lost") return;
    let mineSet = mines;
    if (status === "ready") {
      // 처음 누른 칸과 그 둘레에는 지뢰를 두지 않는다
      const safe = new Set([i, ...neighbors(i, rows, cols)]);
      const pool = Array.from({ length: total }, (_, k) => k).filter((k) => !safe.has(k));
      mineSet = new Set(shuffle(pool).slice(0, mineCount));
      setMines(mineSet);
      setStatus("playing");
      watch.start();
    }
    if (flagMode && status === "playing") return toggleFlag(i);
    if (flags.has(i)) return;

    if (revealed.has(i)) {
      // 숫자 칸: 둘레 깃발 수가 숫자와 같으면 나머지 칸을 한꺼번에 연다
      const around = neighbors(i, rows, cols);
      const n = adjacent(i, mineSet);
      if (n === 0 || around.filter((k) => flags.has(k)).length !== n) return;
      const { next, boom } = openCells(around, mineSet, revealed);
      return finish(next, boom, mineSet);
    }
    const { next, boom } = openCells([i], mineSet, revealed);
    finish(next, boom, mineSet);
  };

  const cellSize = level === "hard" ? 26 : 30;

  return (
    <ToolLayout title="지뢰찾기" description="숫자 힌트로 지뢰 위치를 추리하며 안전한 칸을 모두 엽니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(LEVELS) as Level[]).map((l) => (
              <Button key={l} size="sm" variant={level === l ? "default" : "outline"} onClick={() => reset(l)}>
                {LEVELS[l].label}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => reset()}>
              <RotateCcw className="h-4 w-4" />새 판
            </Button>
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              {best[level] ? formatSeconds(best[level]!) : "기록 없음"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
            <span className="flex items-center gap-1">
              <Bomb className="h-4 w-4" />
              {mineCount - flags.size}
            </span>
            <span>시간 {formatSeconds(result ?? watch.elapsed)}</span>
            <Button
              size="sm"
              variant={flagMode ? "default" : "outline"}
              onClick={() => setFlagMode((f) => !f)}
              aria-pressed={flagMode}
            >
              <Flag className="h-4 w-4" />
              깃발 모드 {flagMode ? "켜짐" : "꺼짐"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            왼쪽 클릭으로 열고, 오른쪽 클릭(휴대폰은 깃발 모드)으로 깃발을 꽂아요. 숫자 칸을 누르면 둘레 깃발 수가 맞을 때
            남은 칸을 한꺼번에 열어요.
          </p>
          {status === "won" && <p className="font-medium text-emerald-600">{formatSeconds(result ?? 0)}에 모두 찾았어요!</p>}
          {status === "lost" && <p className="font-medium text-rose-600">지뢰를 밟았어요. 새 판으로 다시 해 보세요.</p>}
        </Card>

        <div className="overflow-x-auto pb-2">
          <div
            className="grid mx-auto w-max border rounded-md overflow-hidden select-none"
            style={{ gridTemplateColumns: `repeat(${cols}, ${cellSize}px)` }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {Array.from({ length: total }, (_, i) => {
              const open = revealed.has(i);
              const isMine = mines.has(i);
              const showMine = status === "lost" && isMine;
              const n = open ? adjacent(i, mines) : 0;
              const wrongFlag = status === "lost" && flags.has(i) && !isMine;
              return (
                <button
                  key={`${level}-${i}`}
                  type="button"
                  onClick={() => reveal(i)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleFlag(i);
                  }}
                  style={{ width: cellSize, height: cellSize }}
                  className={`border-r border-b text-sm font-bold flex items-center justify-center ${
                    open || showMine
                      ? hit === i
                        ? "bg-rose-500/70"
                        : "bg-background"
                      : "bg-muted-foreground/25 hover:bg-muted-foreground/40"
                  } ${NUMBER_COLOR[n]}`}
                  aria-label={`${Math.floor(i / cols) + 1}행 ${(i % cols) + 1}열`}
                >
                  {wrongFlag ? (
                    <span className="text-rose-600">✕</span>
                  ) : flags.has(i) && !open ? (
                    <Flag className="h-3.5 w-3.5 text-rose-600" />
                  ) : showMine ? (
                    <Bomb className="h-3.5 w-3.5" />
                  ) : open && n > 0 ? (
                    n
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
