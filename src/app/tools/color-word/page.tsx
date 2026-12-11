"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { Palette, RotateCcw, Trophy } from "lucide-react";

const COLORS = [
  { name: "빨강", hex: "#ef4444" },
  { name: "파랑", hex: "#3b82f6" },
  { name: "초록", hex: "#22c55e" },
  { name: "노랑", hex: "#eab308" },
  { name: "보라", hex: "#a855f7" },
  { name: "주황", hex: "#f97316" },
];
const SECONDS = 30;
type Phase = "ready" | "running" | "done";

interface Stimulus {
  word: number; // 글자가 뜻하는 색
  ink: number; // 실제 글자 색 (정답)
}

function nextCard(prev: Stimulus | null): Stimulus {
  let card: Stimulus;
  do {
    const word = randomInt(COLORS.length);
    // 네 번에 한 번쯤은 뜻과 색이 같게 해서 방심하지 않게 한다
    const ink = randomInt(4) === 0 ? word : (word + 1 + randomInt(COLORS.length - 1)) % COLORS.length;
    card = { word, ink };
  } while (prev && card.word === prev.word && card.ink === prev.ink);
  return card;
}

export default function ColorWordPage() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [card, setCard] = useState<Stimulus | null>(null);
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [flash, setFlash] = useState<"ok" | "no" | null>(null);
  const [best, setBest] = useRecord<number>("color-word-best", 0);
  const endAt = useRef(0);
  const rightRef = useRef(0);

  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      const remain = Math.max(0, Math.ceil((endAt.current - performance.now()) / 1000));
      setLeft(remain);
      if (remain === 0) {
        window.clearInterval(id);
        setPhase("done");
        if (rightRef.current > best) setBest(rightRef.current);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, best, setBest]);

  const start = () => {
    setPhase("running");
    setCard(nextCard(null));
    setRight(0);
    setWrong(0);
    rightRef.current = 0;
    setLeft(SECONDS);
    endAt.current = performance.now() + SECONDS * 1000;
  };

  const answer = (i: number) => {
    if (phase !== "running" || !card) return;
    if (i === card.ink) {
      rightRef.current += 1;
      setRight(rightRef.current);
      setFlash("ok");
    } else {
      setWrong((w) => w + 1);
      setFlash("no");
    }
    window.setTimeout(() => setFlash(null), 150);
    setCard(nextCard(card));
  };

  return (
    <ToolLayout title="색깔 글자 테스트" description="글자의 뜻이 아니라 글자 색을 고르는 집중력 테스트입니다">
      <div className="space-y-4">
        <Card className="p-4 gap-2">
          <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
            <span>남은 시간 {left}초</span>
            <span className="text-emerald-600">맞힘 {right}</span>
            <span className="text-rose-600">틀림 {wrong}</span>
            <span className="ml-auto text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              최고 {best}개
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            예: 초록색으로 쓴 「빨강」이 나오면 <b>초록</b>을 눌러야 해요. {SECONDS}초 동안 몇 개 맞히는지 겨뤄요.
          </p>
        </Card>

        <div
          className={`h-48 rounded-xl border flex items-center justify-center transition-colors ${
            flash === "ok" ? "bg-emerald-500/10" : flash === "no" ? "bg-rose-500/10" : "bg-card"
          }`}
        >
          {phase === "ready" && (
            <div className="flex flex-col items-center gap-3">
              <Palette className="h-10 w-10 text-muted-foreground" />
              <Button onClick={start}>시작</Button>
            </div>
          )}
          {phase === "running" && card && (
            <span className="text-6xl sm:text-7xl font-black select-none" style={{ color: COLORS[card.ink].hex }}>
              {COLORS[card.word].name}
            </span>
          )}
          {phase === "done" && (
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="text-4xl font-bold tabular-nums">{right}개 맞힘</div>
              <div className="text-sm text-muted-foreground tabular-nums">
                정확도 {right + wrong ? Math.round((right / (right + wrong)) * 100) : 0}% · 틀림 {wrong}개
              </div>
              <Button className="mt-1" onClick={start}>
                <RotateCcw className="h-4 w-4" />
                다시 하기
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {COLORS.map((c, i) => (
            <Button
              key={c.name}
              variant="outline"
              className="h-14 text-lg"
              onPointerDown={() => answer(i)}
              disabled={phase !== "running"}
            >
              {c.name}
            </Button>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
