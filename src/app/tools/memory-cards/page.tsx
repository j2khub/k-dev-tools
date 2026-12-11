"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shuffle } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { formatSeconds, useStopwatch } from "@/lib/games/useStopwatch";
import { RotateCcw, Trophy } from "lucide-react";

const SYMBOLS = [
  "🍎", "🍋", "🍇", "🍉", "🍑", "🥝", "🌽", "🥕", "🍄",
  "🐶", "🐱", "🐰", "🦊", "🐼", "🐸", "🐧", "🐢", "🐙",
];

const SIZES = {
  small: { label: "4×4", cols: 4, pairs: 8 },
  large: { label: "6×6", cols: 6, pairs: 18 },
} as const;
type Size = keyof typeof SIZES;

interface BestRecord {
  ms: number;
  moves: number;
}

export default function MemoryCardsPage() {
  const [size, setSize] = useState<Size>("small");
  const [deck, setDeck] = useState<string[] | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [best, setBest] = useRecord<Partial<Record<Size, BestRecord>>>("memory-cards-best", {});
  const watch = useStopwatch();
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const { cols, pairs } = SIZES[size];
  const total = pairs * 2;

  const reset = (next: Size = size) => {
    if (timer.current) window.clearTimeout(timer.current);
    setSize(next);
    setDeck(null);
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setResult(null);
    watch.reset();
  };

  const flip = (i: number) => {
    if (result !== null || matched.has(i) || open.includes(i) || open.length === 2) return;
    // 첫 카드를 누르는 순간 섞는다. 뒤집히기 전 카드는 모두 같아 보여 결과에 영향이 없다.
    let cards = deck;
    if (!cards) {
      cards = shuffle(shuffle(SYMBOLS).slice(0, pairs).flatMap((s) => [s, s]));
      setDeck(cards);
      watch.start();
    }
    const nextOpen = [...open, i];
    setOpen(nextOpen);
    if (nextOpen.length < 2) return;

    setMoves((m) => m + 1);
    const [a, b] = nextOpen;
    if (cards[a] === cards[b]) {
      const nextMatched = new Set(matched).add(a).add(b);
      setMatched(nextMatched);
      setOpen([]);
      if (nextMatched.size === total) {
        const ms = watch.stop();
        const movesNow = moves + 1;
        setResult(ms);
        const prev = best[size];
        if (!prev || ms < prev.ms) setBest({ ...best, [size]: { ms, moves: movesNow } });
      }
    } else {
      timer.current = window.setTimeout(() => setOpen([]), 750);
    }
  };

  const record = best[size];

  return (
    <ToolLayout title="카드 짝맞추기" description="뒤집힌 카드 중 같은 그림 두 장을 찾아 모두 짝지어 봅니다">
      <div className="space-y-4">
        <Card className="p-4 gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(SIZES) as Size[]).map((s) => (
              <Button key={s} size="sm" variant={size === s ? "default" : "outline"} onClick={() => reset(s)}>
                {SIZES[s].label}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => reset()}>
              <RotateCcw className="h-4 w-4" />
              다시 섞기
            </Button>
            <span className="ml-auto text-sm text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              {record ? `${formatSeconds(record.ms)} · ${record.moves}번` : "기록 없음"}
            </span>
          </div>
          <div className="flex gap-4 text-sm tabular-nums">
            <span>시간 {formatSeconds(result ?? watch.elapsed)}</span>
            <span>시도 {moves}번</span>
            <span>
              맞춘 짝 {matched.size / 2} / {pairs}
            </span>
          </div>
        </Card>

        {result !== null && (
          <Card className="p-4 items-center text-center gap-2">
            <p className="font-medium text-emerald-600">
              {formatSeconds(result)}, {moves}번 만에 모두 찾았어요!
            </p>
            <Button onClick={() => reset()}>
              <RotateCcw className="h-4 w-4" />한 판 더
            </Button>
          </Card>
        )}

        <div
          className="grid gap-2 mx-auto"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: cols * 88 }}
        >
          {Array.from({ length: total }, (_, i) => {
            const shown = open.includes(i) || matched.has(i);
            return (
              <button
                key={`${size}-${i}`}
                type="button"
                onClick={() => flip(i)}
                aria-label={shown && deck ? deck[i] : `카드 ${i + 1}`}
                className={`aspect-square rounded-lg border text-3xl sm:text-4xl flex items-center justify-center select-none transition-all duration-200 ${
                  shown
                    ? matched.has(i)
                      ? "bg-emerald-500/10 border-emerald-500/40"
                      : "bg-card"
                    : "bg-primary/80 hover:bg-primary border-primary [transform:rotateY(180deg)]"
                }`}
              >
                {shown && deck ? deck[i] : ""}
              </button>
            );
          })}
        </div>
      </div>
    </ToolLayout>
  );
}
