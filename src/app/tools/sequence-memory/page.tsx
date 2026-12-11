"use client";

import { useEffect, useRef, useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { randomInt } from "@/lib/games/random";
import { useRecord } from "@/lib/games/useRecord";
import { Brain, RotateCcw, Trophy } from "lucide-react";

const CELLS = 9;
const ON_MS = 450;
const GAP_MS = 200;
type Phase = "ready" | "showing" | "input" | "over";

export default function SequenceMemoryPage() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [sequence, setSequence] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [best, setBest] = useRecord<number>("sequence-memory-best", 0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const play = (seq: number[]) => {
    clearTimers();
    setSequence(seq);
    setStep(0);
    setPhase("showing");
    const interval = ON_MS + GAP_MS;
    seq.forEach((cell, k) => {
      later(() => setLit(cell), 500 + k * interval);
      later(() => setLit(null), 500 + k * interval + ON_MS);
    });
    later(() => setPhase("input"), 500 + seq.length * interval);
  };

  const start = () => {
    setWrongCell(null);
    play([randomInt(CELLS)]);
  };

  const press = (i: number) => {
    if (phase !== "input") return;
    setPressed(i);
    later(() => setPressed(null), 180);
    if (sequence[step] !== i) {
      setWrongCell(i);
      setPhase("over");
      const score = sequence.length - 1;
      if (score > best) setBest(score);
      return;
    }
    if (step + 1 === sequence.length) {
      setPhase("showing");
      later(() => play([...sequence, randomInt(CELLS)]), 600);
      return;
    }
    setStep(step + 1);
  };

  const level = sequence.length;
  const score = phase === "over" ? level - 1 : Math.max(0, level - 1);

  return (
    <ToolLayout title="순서 기억" description="차례로 켜지는 칸의 순서를 기억해 그대로 따라 누르는 기억력 게임입니다">
      <div className="space-y-4">
        <Card className="p-4 gap-2">
          <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
            <span>단계 {level || "-"}</span>
            <span>
              {phase === "showing" ? "잘 보세요…" : phase === "input" ? `따라 누르세요 (${step}/${level})` : ""}
            </span>
            <span className="ml-auto text-muted-foreground flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              최고 {best}단계
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            단계마다 켜지는 칸이 하나씩 늘어나요. 한 번이라도 틀리면 끝나요.
          </p>
        </Card>

        <div className="grid grid-cols-3 gap-3 mx-auto w-full max-w-[360px]">
          {Array.from({ length: CELLS }, (_, i) => (
            <button
              key={i}
              type="button"
              onPointerDown={() => press(i)}
              disabled={phase !== "input"}
              aria-label={`${i + 1}번 칸`}
              className={`aspect-square rounded-xl border-2 transition-colors duration-100 ${
                wrongCell === i
                  ? "bg-rose-500 border-rose-500"
                  : lit === i || pressed === i
                    ? "bg-primary border-primary"
                    : "bg-card border-border"
              } ${phase === "input" ? "cursor-pointer hover:border-primary/50" : ""}`}
            />
          ))}
        </div>

        <div className="flex flex-col items-center gap-2">
          {phase === "ready" && (
            <Button onClick={start}>
              <Brain className="h-4 w-4" />
              시작
            </Button>
          )}
          {phase === "over" && (
            <>
              <p className="font-medium">
                {score > 0 ? `${score}단계까지 기억했어요` : "첫 단계에서 틀렸어요"}
                {score > 0 && score >= best && " · 최고 기록!"}
              </p>
              <Button onClick={start}>
                <RotateCcw className="h-4 w-4" />
                다시 하기
              </Button>
            </>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
